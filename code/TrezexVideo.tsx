import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

/*
 * Plays one of the Blender-rendered Trezex videos with the same behaviour as the original code components:
 * starts when it scrolls into view (same threshold as before), plays once, click to replay,
 * reduced motion shows the last frame. The video frame is larger than the card, so it overflows the box
 * by the same margins it was rendered with; screen blending lets the black frame vanish into the page.
 * On the canvas (static render) only the poster image is shown, so the editor does not hold video decoders.
 * Live, the video only loads when it is within about one and a half screens.
 */
type Clip = "arrive" | "split" | "flip_red" | "flip_white" | "flip_green" | "film"

const CLIPS: Record<Clip, { box: [number, number]; frame: [number, number]; amount: number; label: string }> = {
    arrive: { box: [420, 265], frame: [640, 520], amount: 0.1, label: "Piros-fehér-zöld Trezex kártya" },
    split: { box: [520, 328], frame: [760, 560], amount: 0.6, label: "Piros-fehér-zöld Trezex kártya, amely piros, fehér és zöld kártyára nyílik szét" },
    flip_red: { box: [300, 190], frame: [460, 350], amount: 0.6, label: "Trezex kártya, hátoldalán: Welcome" },
    flip_white: { box: [300, 190], frame: [460, 350], amount: 0.6, label: "Trezex kártya, hátoldalán: to" },
    flip_green: { box: [300, 190], frame: [460, 350], amount: 0.6, label: "Trezex kártya, hátoldalán: Hungary" },
    film: { box: [540, 960], frame: [540, 960], amount: 0.5, label: "Animált bemutató: a Trezex magyar kiadású piros-fehér-zöld kártyája és a három kártyából álló gyűjtemény." },
}

interface Props {
    clip?: Clip
    src?: string
    poster?: string
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function TrezexVideo({ clip = "arrive", src = "", poster = "", style }: Props) {
    const spec = CLIPS[clip] || CLIPS.arrive
    const isStatic = useIsStaticRenderer()
    const box = useRef<HTMLDivElement>(null)
    const video = useRef<HTMLVideoElement>(null)
    const pausedRef = useRef(false)
    const [near, setNear] = useState(false)
    const [ended, setEnded] = useState(false)
    const [paused, setPaused] = useState(false)
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // load only when the element gets close to the screen
    useEffect(() => {
        const node = box.current
        if (!node || isStatic || reduced) return
        const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: "150% 0px" })
        io.observe(node)
        return () => io.disconnect()
    }, [isStatic, reduced])

    useEffect(() => {
        const v = video.current, node = box.current
        if (!v || !node || !near) return
        // React does not always write the muted attribute; browsers only autoplay muted video
        v.muted = true
        v.defaultMuted = true
        v.setAttribute("muted", "")
        let started = false
        const events = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"]
        const retry = () => { events.forEach((ev) => window.removeEventListener(ev, retry, true)); if (started && v.paused && !v.ended && !pausedRef.current) v.play().catch(() => {}) }
        // if the browser still refuses, start on the first interaction
        const start = () => v.play().catch(() => events.forEach((ev) => window.addEventListener(ev, retry, { capture: true, passive: true })))
        const io = new IntersectionObserver((entries) => {
            const e = entries[0]
            const visible = e.isIntersecting && e.intersectionRatio >= spec.amount - 0.001
            if (visible && !started) { started = true; start() }
            if (clip === "film" && started && !v.ended) { if (!e.isIntersecting) v.pause(); else if (!pausedRef.current) start() }
        }, { threshold: [0, spec.amount] })
        io.observe(node)
        return () => { io.disconnect(); events.forEach((ev) => window.removeEventListener(ev, retry, true)) }
    }, [near, clip, spec.amount, src])

    const replay = () => { const v = video.current; if (!v) return; v.currentTime = 0; setEnded(false); setPaused(false); pausedRef.current = false; v.play().catch(() => {}) }
    const toggle = () => { const v = video.current; if (!v) return; if (v.paused) { v.play().catch(() => {}); setPaused(false); pausedRef.current = false } else { v.pause(); setPaused(true); pausedRef.current = true } }
    const [bw, bh] = spec.box, [fw, fh] = spec.frame
    const frameStyle: React.CSSProperties = {
        position: "absolute", pointerEvents: "none", objectFit: "cover", mixBlendMode: "screen",
        width: (fw / bw) * 100 + "%", height: (fh / bh) * 100 + "%",
        left: (-(fw - bw) / 2 / bw) * 100 + "%", top: (-(fh - bh) / 2 / bh) * 100 + "%",
    }
    const btn: React.CSSProperties = { font: "500 13px Inter, sans-serif", color: "#fff", background: "rgba(2,7,27,0.75)", border: "1px solid rgba(58,158,240,0.7)", borderRadius: 14, padding: "8px 14px", cursor: "pointer" }
    const still = isStatic || reduced

    return (
        <div ref={box} role="img" aria-label={spec.label} onClick={clip === "film" || still ? undefined : replay}
            style={{ ...style, position: "relative", width: "100%", height: "100%", cursor: clip === "film" || still ? "default" : "pointer" }}>
            {still ? (
                poster ? <img src={poster} alt="" style={frameStyle} /> : null
            ) : (
                <video ref={video} src={near ? src : undefined} muted playsInline preload="auto" onEnded={() => setEnded(true)} style={frameStyle} />
            )}
            {clip === "film" && !still && (
                <div style={{ position: "absolute", right: 10, bottom: 10, display: "flex", gap: 8 }}>
                    {!ended && <button type="button" style={btn} onClick={toggle}>{paused ? "Lejátszás" : "Szünet"}</button>}
                    <button type="button" style={btn} onClick={replay}>Újra</button>
                </div>
            )}
        </div>
    )
}

addPropertyControls(TrezexVideo, {
    clip: { type: ControlType.Enum, title: "Clip", options: ["arrive", "split", "flip_red", "flip_white", "flip_green", "film"], defaultValue: "arrive" },
    src: { type: ControlType.File, title: "Video", allowedFileTypes: ["mp4", "webm"] },
    poster: { type: ControlType.Image, title: "Poster (last frame)" },
})
