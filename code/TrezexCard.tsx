import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { motion, useAnimationControls, useInView, useReducedMotion } from "framer-motion"

type Kind = "tri" | "red" | "white" | "green"
interface Props {
    kind?: Kind
    motionType?: "spin" | "flip" | "split" | "arrive"
    backText?: string
    startDelay?: number
    returnAt?: number
    showBack?: boolean
    previewTime?: number
    style?: React.CSSProperties
}

const RED = "#CE2939"
const GREEN = "#477050"
const WHITE = "#FFFFFF"
const TRICOLOR = "linear-gradient(180deg, " + RED + " 0%, " + RED + " 33.4%, #FFFFFF 33.4%, #FFFFFF 66.6%, " + GREEN + " 66.6%, " + GREEN + " 100%)"

function faceStyle(background: string): React.CSSProperties {
    return {
        position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background,
        border: "1px solid rgba(159,232,255,0.55)", boxShadow: "0 20px 60px rgba(58,158,240,0.35)",
        backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
    }
}

function CardFront({ ink }: { ink: string }) {
    return (
        <React.Fragment>
            <div style={{ position: "absolute", left: 20, top: 16, font: "700 24px Sora, sans-serif", color: ink }}>trezex</div>
            <div style={{ position: "absolute", left: 20, bottom: 20, width: 44, height: 34, borderRadius: 7, background: "#D9B45A" }} />
            <div style={{ position: "absolute", right: 20, bottom: 20, width: 34, height: 34, borderRadius: 17, background: ink === WHITE ? "rgba(255,255,255,0.55)" : "rgba(16,20,24,0.25)" }} />
        </React.Fragment>
    )
}

function CardBack({ ink }: { ink: string }) {
    return (
        <React.Fragment>
            <div style={{ position: "absolute", left: 0, right: 0, top: "10%", height: "16%", background: "#101418" }} />
            <div style={{ position: "absolute", right: 20, bottom: 16, font: "700 24px Sora, sans-serif", color: ink }}>trezex</div>
        </React.Fragment>
    )
}

/* ---------- split timeline (seconds) ---------- */
const SPLIT_END = 9.3
// the opening and everything after it is keyed on the original clock, shifted this much earlier
const SHIFT = 1.5

function clamp01(v: number) {
    return Math.min(1, Math.max(0, v))
}
function smooth(v: number) {
    const u = clamp01(v)
    return u * u * u * (u * (u * 6 - 15) + 10)
}
function lerp(a: number, b: number, u: number) {
    return a + (b - a) * u
}
/** Piecewise eased keyframes: [time, value] pairs. */
function key(t: number, frames: number[][]) {
    if (t <= frames[0][0]) return frames[0][1]
    for (let i = 1; i < frames.length; i++) {
        if (t <= frames[i][0]) {
            const a = frames[i - 1]
            const b = frames[i]
            return lerp(a[1], b[1], smooth((t - a[0]) / (b[0] - a[0])))
        }
    }
    return frames[frames.length - 1][1]
}

function splitState(t: number) {
    const spinU = clamp01((t - 0.3) / 2.5)
    const later = t + SHIFT
    return {
        // whole card: four turns around the vertical axis, slowing to a stop
        spin: 1440 * (1 - Math.pow(1 - spinU, 3)),
        // 0 = one tricolor card, 1 = three tilted cards
        open: key(later, [[4.4, 0], [5.5, 1], [9.5, 1], [10.7, 0]]),
        // distance between the cards: towards each other, then apart
        spread: key(later, [[5.6, 1], [6.35, 0.3], [7.1, 1.22], [7.5, 1.05], [9.5, 1.05], [10.7, 1]]),
        // one turn per card around its short axis, staggered
        flips: [0, 1, 2].map((i) => 360 * smooth((later - (7.4 + i * 0.28)) / 1.5)),
    }
}

function SplitCard({ previewTime = 0, style }: Props) {
    const isStatic = useIsStaticRenderer()
    const reduced = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    const inView = useInView(ref, { amount: 0.6, once: true })
    const [time, setTime] = useState(0)
    const [run, setRun] = useState(0)
    const [height, setHeight] = useState(328)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        const measure = () => setHeight(node.offsetHeight || 328)
        measure()
        if (typeof ResizeObserver === "undefined") return
        const observer = new ResizeObserver(measure)
        observer.observe(node)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (isStatic || reduced || !inView) return
        let frame = 0
        let start: number | null = null
        const tick = (now: number) => {
            if (start === null) start = now
            const next = Math.min(SPLIT_END, (now - start) / 1000)
            setTime(next)
            if (next < SPLIT_END) frame = requestAnimationFrame(tick)
        }
        setTime(0)
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [inView, run, isStatic, reduced])

    const s = splitState(isStatic ? previewTime : reduced ? 0 : time)
    const open = s.open
    const separated = open > 0.001
    // the stripes grow into full cards slightly after the stack starts to part
    const grow = smooth((open - 0.08) / 0.8)

    return (
        <div
            ref={ref}
            role="img"
            aria-label="Piros-fehér-zöld Trezex kártya, amely piros, fehér és zöld kártyára nyílik szét"
            onClick={() => setRun((n) => n + 1)}
            style={{ ...style, position: "relative", width: "100%", height: "100%", perspective: 1100, cursor: "pointer" }}
        >
            {!separated ? (
                <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: "rotateY(" + s.spin + "deg)" }}>
                    <div style={faceStyle(TRICOLOR)}>
                        <CardFront ink={WHITE} />
                    </div>
                    <div style={{ ...faceStyle(TRICOLOR), transform: "rotateY(180deg)" }}>
                        <CardBack ink={WHITE} />
                    </div>
                </div>
            ) : (
                [
                <div key="glow" style={{ position: "absolute", inset: 0, borderRadius: 18, background: "rgba(58,158,240,0.3)", filter: "blur(30px)", transform: "translateY(20px)", opacity: clamp01(1 - grow) }} />,
                ...[RED, WHITE, GREEN].map((color, i) => {
                    const level = 1 - i // red on top, green at the bottom
                    const ink = color === WHITE ? "#101418" : WHITE
                    const gap = height * 0.36 * s.spread * open
                    const top = "calc(" + i * 33.333 * (1 - grow) + "% - " + (60 * grow + (i > 0 ? 0.6 : 0)) + "px)"
                    const bottom = "calc(" + (2 - i) * 33.333 * (1 - grow) + "% - " + (60 * grow + (i < 2 ? 0.6 : 0)) + "px)"
                    const side = -60 * grow + "px"
                    const clipPath = "inset(" + top + " " + side + " " + bottom + " " + side + ")"
                    // mid-turn the card pulls back, so it does not sweep into the text above
                    const turn = Math.sin((s.flips[i] * Math.PI) / 180)
                    const scale = lerp(1, 0.66, open) * (1 - 0.28 * turn * turn)
                    const tilt = 45 * open * (1 - 0.25 * turn * turn)
                    const face = { ...faceStyle(color), clipPath, boxShadow: "0 20px 60px rgba(58,158,240," + 0.35 * grow + ")" }
                    const transform =
                        "translateY(" + height * 0.1 * open + "px) rotateX(" + tilt + "deg) rotateZ(" + -12 * open + "deg) " +
                        "translateZ(" + level * gap + "px) scale3d(" + scale + "," + scale + "," + scale + ") rotateY(" + s.flips[i] + "deg)"
                    return (
                        <div key={color} style={{ position: "absolute", inset: 0, zIndex: 3 - i, transformStyle: "preserve-3d", transform }}>
                            <div style={face}>
                                <CardFront ink={ink} />
                            </div>
                            <div style={{ ...face, transform: "rotateY(180deg)" }}>
                                <CardBack ink={ink} />
                            </div>
                        </div>
                    )
                }),
                ]
            )}
        </div>
    )
}

/* ---------- arrive timeline (seconds) ---------- */
const ARRIVE_END = 2.65

function arriveState(t: number) {
    const ring = clamp01((t - 1.45) / 0.9)
    return {
        rise: 1 - Math.pow(1 - clamp01((t - 0.6) / 1.1), 3),
        // comes in nearly flat, tips past upright once and settles
        pitch: key(t, [[0.6, 74], [1.55, -9], [1.9, 3.5], [2.2, 0]]),
        opacity: clamp01((t - 0.6) / 0.35),
        ring,
        ringOpacity: 0.9 * Math.sin(Math.PI * ring),
        sweep: clamp01((t - 1.7) / 0.95),
        // how much the pointer or scroll may tilt the card
        free: smooth((t - 1.9) / 0.5),
    }
}

function ArriveCard({ previewTime = 0, style }: Props) {
    const isStatic = useIsStaticRenderer()
    const reduced = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    // starts early: the card may sit partly below the fold and must not stay hidden
    const entered = useInView(ref, { amount: 0.1, once: true })
    const visible = useInView(ref)
    const [time, setTime] = useState(0)
    const [run, setRun] = useState(0)
    const [height, setHeight] = useState(265)
    const [tilt, setTilt] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const node = ref.current
        if (!node) return
        const measure = () => setHeight(node.offsetHeight || 265)
        measure()
        if (typeof ResizeObserver === "undefined") return
        const observer = new ResizeObserver(measure)
        observer.observe(node)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (isStatic || reduced || !entered) return
        let frame = 0
        let start: number | null = null
        const tick = (now: number) => {
            if (start === null) start = now
            const next = Math.min(ARRIVE_END, (now - start) / 1000)
            setTime(next)
            if (next < ARRIVE_END) frame = requestAnimationFrame(tick)
        }
        setTime(0)
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [entered, run, isStatic, reduced])

    // tilt: follows the mouse on desktop, the scroll position on touch screens
    useEffect(() => {
        if (isStatic || reduced || !visible) return
        const node = ref.current
        if (!node) return
        const target = { x: 0, y: 0 }
        const current = { x: 0, y: 0 }
        let frame = 0
        let last = 0
        const limit = (v: number) => Math.min(1, Math.max(-1, v))
        const step = (now: number) => {
            const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
            last = now
            const k = 1 - Math.exp(-dt * 9)
            current.x += (target.x - current.x) * k
            current.y += (target.y - current.y) * k
            const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.002
            if (!moving) {
                current.x = target.x
                current.y = target.y
            }
            setTilt({ x: current.x, y: current.y })
            frame = moving ? requestAnimationFrame(step) : 0
        }
        const aim = (x: number, y: number) => {
            target.x = x
            target.y = y
            if (!frame) {
                last = 0
                frame = requestAnimationFrame(step)
            }
        }
        const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches
        const onMove = (e: PointerEvent) => {
            const box = node.getBoundingClientRect()
            aim(limit((e.clientX - box.left - box.width / 2) / (box.width * 0.6)), limit((e.clientY - box.top - box.height / 2) / (box.height * 0.6)))
        }
        const onLeave = (e: MouseEvent) => {
            if (!e.relatedTarget) aim(0, 0)
        }
        const onScroll = () => {
            const box = node.getBoundingClientRect()
            const offset = limit((box.top + box.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2))
            aim(offset * 0.4, -offset)
        }
        if (mouse) {
            window.addEventListener("pointermove", onMove, { passive: true })
            window.addEventListener("mouseout", onLeave)
        } else {
            window.addEventListener("scroll", onScroll, { passive: true, capture: true })
            onScroll()
        }
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("mouseout", onLeave)
            window.removeEventListener("scroll", onScroll, true)
        }
    }, [visible, isStatic, reduced])

    const s = arriveState(isStatic ? previewTime || ARRIVE_END : reduced ? ARRIVE_END : time)
    const rotateX = s.pitch - tilt.y * 10 * s.free
    const rotateY = tilt.x * 10 * s.free
    const away = 1 - s.rise
    // logo and chip float above the surface only while the card is tilted
    const lift = 0.5 + height * 0.09 * s.free * Math.min(1, Math.max(Math.abs(tilt.x), Math.abs(tilt.y)) * 2.5)

    return (
        <div
            ref={ref}
            role="img"
            aria-label="Piros-fehér-zöld Trezex kártya"
            onClick={() => setRun((n) => n + 1)}
            style={{ ...style, position: "relative", width: "100%", height: "100%", perspective: 1100, cursor: "pointer" }}
        >
            <div
                style={{
                    position: "absolute", left: "-6%", right: "-6%", bottom: "-9%", height: "22%", borderRadius: "50%",
                    border: "2px solid rgba(58,158,240,0.9)", boxShadow: "0 0 36px rgba(58,158,240,0.9), inset 0 0 24px rgba(34,211,238,0.6)",
                    opacity: s.ringOpacity, transform: "scale(" + lerp(0.55, 1.2, s.ring) + ")", pointerEvents: "none",
                }}
            />
            <div
                style={{
                    position: "absolute", inset: 0, transformStyle: "preserve-3d",
                    opacity: s.opacity < 1 ? s.opacity : undefined,
                    transform:
                        "translateY(" + height * 0.6 * away + "px) translateZ(" + -420 * away + "px) " +
                        "rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) rotateZ(" + -14 * away + "deg)",
                }}
            >
                <div style={faceStyle(TRICOLOR)}>
                    {s.sweep > 0 && s.sweep < 1 ? (
                        <div
                            style={{
                                position: "absolute", top: "-20%", bottom: "-20%", width: "42%", left: lerp(-60, 125, s.sweep) + "%",
                                transform: "skewX(-18deg)",
                                background: "linear-gradient(90deg, rgba(159,232,255,0) 0%, rgba(159,232,255,0.8) 50%, rgba(159,232,255,0) 100%)",
                            }}
                        />
                    ) : null}
                </div>
                <div
                    style={{
                        position: "absolute", inset: 0, pointerEvents: "none", transform: "translateZ(" + lift + "px)",
                        filter: lift > 1 ? "drop-shadow(0 " + lift * 0.3 + "px 6px rgba(0,0,0,0.35))" : undefined,
                    }}
                >
                    <CardFront ink={WHITE} />
                </div>
            </div>
        </div>
    )
}

function SpinFlipCard(props: Props) {
    const { kind = "red", motionType = "flip", backText = "Welcome", startDelay = 0, returnAt = 4.4, showBack = false, style } = props
    const isStatic = useIsStaticRenderer()
    const reduced = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    const inView = useInView(ref, { amount: 0.6, once: true })
    const controls = useAnimationControls()
    const [run, setRun] = useState(0)

    useEffect(() => {
        if (isStatic || reduced || !inView) return
        controls.stop()
        controls.set({ rotateX: 0, rotateY: 0 })
        if (motionType === "spin") {
            controls.start({ rotateY: 1440, transition: { delay: startDelay + 0.3, duration: 4, ease: [0.2, 0.55, 0.15, 1] } })
        } else {
            const flip = 0.9
            const inStart = startDelay + 0.3
            const outStart = Math.max(returnAt, inStart + flip + 0.5)
            const total = outStart + flip
            controls.start({
                rotateX: [0, 0, 180, 180, 360],
                transition: { duration: total, times: [0, inStart / total, (inStart + flip) / total, outStart / total, 1], ease: "easeInOut" },
            })
        }
    }, [inView, run, isStatic, reduced, motionType, startDelay, returnAt, controls])

    const light = kind === "white"
    const ink = light ? "#101418" : WHITE
    const fill = kind === "red" ? RED : kind === "green" ? GREEN : WHITE
    const face = faceStyle(kind === "tri" ? TRICOLOR : fill)
    const backTurn = motionType === "spin" ? "rotateY(180deg)" : "rotateX(180deg)"
    const preview = isStatic && showBack ? (motionType === "spin" ? { rotateY: 180 } : { rotateX: 180 }) : undefined

    return (
        <div
            ref={ref}
            role="img"
            aria-label={kind === "tri" ? "Piros-fehér-zöld Trezex kártya" : "Trezex kártya, hátoldalán: " + backText}
            onClick={() => setRun((n) => n + 1)}
            style={{ ...style, position: "relative", width: "100%", height: "100%", perspective: 1100, containerType: "inline-size", cursor: "pointer" } as any}
        >
            <motion.div
                key={preview ? "back" : "front"}
                initial={preview || false}
                animate={preview || controls}
                style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}
            >
                <div style={face}>
                    <CardFront ink={ink} />
                </div>
                <div style={{ ...face, transform: backTurn }}>
                    {motionType === "spin" ? (
                        <CardBack ink={WHITE} />
                    ) : (
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: "15cqw", color: ink }}>{backText}</div>
                    )}
                </div>
            </motion.div>
        </div>
    )
}

/**
 * Trezex card with a spin, a text reveal flip, a spin that opens into three stacked cards,
 * or an arrival followed by pointer or scroll tilt. Runs when in view, click to replay.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function TrezexCard(props: Props) {
    if (props.motionType === "split") return <SplitCard {...props} />
    if (props.motionType === "arrive") return <ArriveCard {...props} />
    return <SpinFlipCard {...props} />
}

addPropertyControls(TrezexCard, {
    kind: { type: ControlType.Enum, title: "Color", options: ["tri", "red", "white", "green"], optionTitles: ["Tricolor", "Red", "White", "Green"], defaultValue: "red", hidden: (p: Props) => p.motionType === "split" || p.motionType === "arrive" },
    motionType: { type: ControlType.Enum, title: "Motion", options: ["spin", "flip", "split", "arrive"], optionTitles: ["Spin", "Flip", "Spin + split", "Arrive + tilt"], defaultValue: "flip" },
    backText: { type: ControlType.String, title: "Back text", defaultValue: "Welcome", hidden: (p: Props) => p.motionType !== "flip" },
    startDelay: { type: ControlType.Number, title: "Delay s", min: 0, max: 6, step: 0.1, defaultValue: 0, hidden: (p: Props) => p.motionType === "split" || p.motionType === "arrive" },
    returnAt: { type: ControlType.Number, title: "Return s", min: 1, max: 12, step: 0.1, defaultValue: 4.4, hidden: (p: Props) => p.motionType !== "flip" },
    showBack: { type: ControlType.Boolean, title: "Show back", defaultValue: false, hidden: (p: Props) => p.motionType === "split" || p.motionType === "arrive" },
    previewTime: { type: ControlType.Number, title: "Preview s", min: 0, max: 9.3, step: 0.1, defaultValue: 0, hidden: (p: Props) => p.motionType !== "split" && p.motionType !== "arrive" },
})
