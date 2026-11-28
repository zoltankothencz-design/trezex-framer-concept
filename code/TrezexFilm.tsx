import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

const W = 540
const H = 960
const DUR = 20.9
const COL = { navy: "#02071B", deep: "#063B87", blue: "#1562B8", bright: "#3A9EF0", violet: "#5425AC", cyan: "#22D3EE", glow: "#9FE8FF", red: "#CE2939", green: "#477050" }
const HEAD = "Sora, Inter, sans-serif"
const BODY = "Inter, sans-serif"

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3)
const easeIO = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

function seeded(seed: number) {
    let s = seed
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

function make(w: number, h: number) {
    const c = document.createElement("canvas")
    c.width = w
    c.height = h
    return c
}

function rr(g: any, x: number, y: number, w: number, h: number, r: number) {
    g.beginPath()
    g.moveTo(x + r, y)
    g.arcTo(x + w, y, x + w, y + h, r)
    g.arcTo(x + w, y + h, x, y + h, r)
    g.arcTo(x, y + h, x, y, r)
    g.arcTo(x, y, x + w, y, r)
    g.closePath()
}

function fitFont(g: any, text: string, weight: number, size: number, family: string, max: number) {
    g.font = weight + " " + size + "px " + family
    const m = g.measureText(text).width
    if (m > max) size = Math.floor((size * max) / m)
    g.font = weight + " " + size + "px " + family
    return size
}

function miniCard(g: any, cx: number, cy: number, w: number, rot: number, kind: string) {
    const h = w * 0.63
    g.save()
    g.translate(cx, cy)
    g.rotate(rot)
    g.shadowColor = "rgba(58,158,240,0.8)"
    g.shadowBlur = 24
    rr(g, -w / 2, -h / 2, w, h, w * 0.07)
    g.fillStyle = kind === "red" ? COL.red : kind === "green" ? COL.green : "#FFFFFF"
    g.fill()
    g.shadowBlur = 0
    if (kind === "tri") {
        g.save()
        g.clip()
        g.fillStyle = COL.red
        g.fillRect(-w / 2, -h / 2, w, h / 3)
        g.fillStyle = "#FFFFFF"
        g.fillRect(-w / 2, -h / 6, w, h / 3)
        g.fillStyle = COL.green
        g.fillRect(-w / 2, h / 6, w, h / 3 + 1)
        g.restore()
    }
    const dark = kind === "white" || kind === "tri"
    g.fillStyle = "#D9B45A"
    rr(g, -w * 0.38, -h * 0.08, w * 0.13, h * 0.18, 4)
    g.fill()
    g.fillStyle = kind === "tri" ? "#FFFFFF" : dark ? "#101418" : "#FFFFFF"
    g.font = "700 " + Math.round(w * 0.11) + "px " + HEAD
    g.textAlign = "left"
    g.fillText("trezex", -w * 0.4, -h * 0.24)
    g.fillStyle = kind === "white" ? "rgba(16,20,24,0.25)" : "rgba(255,255,255,0.55)"
    g.beginPath()
    g.arc(w * 0.33, h * 0.28, w * 0.065, 0, Math.PI * 2)
    g.fill()
    g.restore()
}

const SCREENS = [
    { a: "TREZEX", b: "MAGYARORSZÁGON", sub: "Fizetés, küldés, gyűjtés", kind: 0 },
    { a: "MAGYAR", b: "KIADÁS", sub: "Egy kártya, három szín", kind: 1 },
    { a: "HÁROM", b: "KÁRTYA", sub: "Piros, fehér, zöld", kind: 2 },
    { a: "GYŰJTSD", b: "ÖSSZE", sub: "Mindhárom a tiéd lehet", kind: 3 },
]

function panelTexture(i: number) {
    const s = SCREENS[i]
    const c = make(840, 800)
    const g: any = c.getContext("2d")
    const bg = g.createLinearGradient(0, 0, 840, 800)
    bg.addColorStop(0, "#071a3d")
    bg.addColorStop(0.55, COL.navy)
    bg.addColorStop(1, "#06245a")
    rr(g, 0, 0, 840, 800, 44)
    g.fillStyle = bg
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = "rgba(58,158,240,0.10)"
    g.fillRect(0, 0, 150, 800)
    for (let k = 0; k < 9; k++) {
        g.fillStyle = k === i + 1 ? COL.bright : "rgba(159,232,255,0.35)"
        rr(g, 30, 110 + k * 70, 24, 24, 6)
        g.fill()
        g.fillRect(70, 118 + k * 70, 55 - (k % 3) * 10, 7)
    }
    for (let k = 0; k < 4; k++) {
        g.fillStyle = "rgba(159,232,255,0.5)"
        g.fillRect(190 + k * 110, 42, 70, 8)
    }
    g.fillStyle = "#FFFFFF"
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(730 + k * 30, 46, 7, 0, 7); g.fill() }
    rr(g, 180, 90, 628, 450, 26)
    g.fillStyle = "rgba(6,59,135,0.35)"
    g.fill()
    g.strokeStyle = "rgba(58,158,240,0.55)"
    g.lineWidth = 3
    g.stroke()
    g.textAlign = "left"
    g.fillStyle = "#FFFFFF"
    fitFont(g, s.a, 800, 66, HEAD, 560)
    g.fillText(s.a, 215, 175)
    fitFont(g, s.b, 800, 66, HEAD, 560)
    g.fillText(s.b, 215, 248)
    g.fillStyle = COL.glow
    g.font = "400 28px " + BODY
    g.fillText(s.sub, 215, 295)
    if (s.kind === 0) {
        const r = seeded(11)
        g.globalCompositeOperation = "lighter"
        const cols = [COL.cyan, COL.bright, COL.violet, COL.red, "#ffb347"]
        for (let k = 0; k < 90; k++) {
            const ang = -0.15 - r() * 0.95
            const len = 90 + r() * 330
            g.strokeStyle = cols[k % cols.length]
            g.globalAlpha = 0.25 + r() * 0.5
            g.lineWidth = 2 + r() * 7
            g.beginPath()
            g.moveTo(300, 510)
            g.lineTo(300 + Math.cos(ang) * len, 510 + Math.sin(ang) * len * 0.55)
            g.stroke()
        }
        g.globalAlpha = 1
        g.globalCompositeOperation = "source-over"
        for (let k = 4; k > 0; k--) { g.beginPath(); g.arc(660, 420, k * 22, 0, 7); g.fillStyle = k % 2 ? COL.bright : COL.navy; g.fill() }
    } else if (s.kind === 1) {
        miniCard(g, 520, 420, 330, -0.1, "tri")
    } else if (s.kind === 2) {
        miniCard(g, 355, 435, 210, -0.28, "red")
        miniCard(g, 505, 415, 210, 0, "white")
        miniCard(g, 655, 435, 210, 0.28, "green")
    } else {
        const kinds = ["red", "white", "green"]
        for (let k = 0; k < 3; k++) {
            const x = 310 + k * 185
            miniCard(g, x, 395, 160, 0, kinds[k])
            g.fillStyle = COL.cyan
            g.beginPath(); g.arc(x, 485, 18, 0, 7); g.fill()
            g.strokeStyle = COL.navy; g.lineWidth = 5
            g.beginPath(); g.moveTo(x - 8, 485); g.lineTo(x - 2, 492); g.lineTo(x + 10, 478); g.stroke()
        }
        g.fillStyle = "#FFFFFF"; g.font = "700 30px " + HEAD; g.textAlign = "right"
        g.fillText("3/3", 775, 295)
    }
    for (let k = 0; k < 3; k++) {
        const x = 180 + k * 214
        rr(g, x, 570, 200, 190, 22)
        g.fillStyle = "rgba(21,98,184,0.22)"; g.fill()
        g.strokeStyle = "rgba(58,158,240,0.5)"; g.lineWidth = 2; g.stroke()
        if (k === 0) {
            g.lineWidth = 16
            g.strokeStyle = "rgba(159,232,255,0.2)"; g.beginPath(); g.arc(x + 100, 665, 55, 0, 7); g.stroke()
            g.strokeStyle = COL.cyan; g.beginPath(); g.arc(x + 100, 665, 55, -1.57, 2.6 + i * 0.4); g.stroke()
        } else if (k === 1) {
            for (let b = 0; b < 7; b++) { const bh = 30 + ((b * 37 + i * 23) % 100); g.fillStyle = b % 2 ? COL.bright : COL.violet; g.fillRect(x + 24 + b * 23, 735 - bh, 14, bh) }
        } else {
            g.strokeStyle = COL.glow; g.lineWidth = 5; g.beginPath()
            for (let p = 0; p <= 8; p++) { const yy = 700 - Math.sin(p * 0.9 + i) * 30 - p * 6; if (p) g.lineTo(x + 20 + p * 20, yy); else g.moveTo(x + 20, yy) }
            g.stroke()
        }
    }
    g.restore()
    return c
}

function project(x: number, y: number, z: number, yaw: number, pitch: number, cx: number, cy: number) {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw)
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw)
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch)
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch)
    const s = 1100 / (1100 + z2)
    return [cx + x1 * s, cy + y2 * s]
}

function tri(g: any, img: any, s: number[][], d: number[][]) {
    const [s0, s1, s2] = s
    const [d0, d1, d2] = d
    const mx = (d0[0] + d1[0] + d2[0]) / 3
    const my = (d0[1] + d1[1] + d2[1]) / 3
    const grow = (p: number[]) => { const dx = p[0] - mx, dy = p[1] - my, l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * 0.9, p[1] + (dy / l) * 0.9] }
    const den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1])
    const calc = (k: number) => [
        (d0[k] * (s1[1] - s2[1]) + d1[k] * (s2[1] - s0[1]) + d2[k] * (s0[1] - s1[1])) / den,
        (d0[k] * (s2[0] - s1[0]) + d1[k] * (s0[0] - s2[0]) + d2[k] * (s1[0] - s0[0])) / den,
        (d0[k] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[k] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[k] * (s0[0] * s1[1] - s1[0] * s0[1])) / den,
    ]
    const X = calc(0), Y = calc(1)
    const a = grow(d0), b = grow(d1), c = grow(d2)
    g.save()
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath(); g.clip()
    g.transform(X[0], Y[0], X[1], Y[1], X[2], Y[2])
    g.drawImage(img, 0, 0)
    g.restore()
}

function panel(g: any, img: any, yaw: number, pitch: number, cx: number, cy: number, w: number, h: number, mirror: boolean) {
    const N = 8
    const depth = 20
    const corner = (z: number) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map((p) => project(p[0], p[1], z, yaw, pitch, cx, cy))
    const front = Math.cos(yaw) >= 0
    const near = corner(front ? -depth / 2 : depth / 2)
    const far = corner(front ? depth / 2 : -depth / 2)
    const poly = (pts: number[][]) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath() }
    g.save()
    g.fillStyle = "rgba(58,158,240,0.35)"
    g.strokeStyle = COL.bright
    g.lineWidth = 2
    poly(far); g.fill(); g.stroke()
    for (let i = 0; i < 4; i++) { poly([near[i], near[(i + 1) % 4], far[(i + 1) % 4], far[i]]); g.fill(); g.stroke() }
    g.restore()
    const z = front ? -depth / 2 : depth / 2
    const pt = (i: number, j: number) => {
        let u = i / N
        const v = j / N
        const lx = (front ? u - 0.5 : 0.5 - u) * w
        return project(lx, (v - 0.5) * h, z, yaw, pitch, cx, cy)
    }
    if (Math.abs(Math.cos(yaw)) > 0.04 && Math.abs(Math.cos(pitch)) > 0.04) {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
            const sx = (n: number) => (n / N) * img.width
            const sy = (n: number) => (n / N) * img.height
            const d00 = pt(i, j), d10 = pt(i + 1, j), d11 = pt(i + 1, j + 1), d01 = pt(i, j + 1)
            tri(g, img, [[sx(i), sy(j)], [sx(i + 1), sy(j)], [sx(i + 1), sy(j + 1)]], [d00, d10, d11])
            tri(g, img, [[sx(i), sy(j)], [sx(i + 1), sy(j + 1)], [sx(i), sy(j + 1)]], [d00, d11, d01])
        }
    }
    g.save()
    g.shadowColor = COL.bright
    g.shadowBlur = 28
    g.strokeStyle = COL.glow
    g.lineWidth = 3.5
    g.lineJoin = "round"
    poly(near); g.stroke(); g.stroke()
    g.restore()
}

function pedestal(g: any, t: number, cy: number, power: number, violet: boolean) {
    if (power <= 0) return
    g.save()
    g.globalAlpha = power
    g.globalCompositeOperation = "lighter"
    const pulse = 1 + Math.sin(t * 5) * 0.04
    const beam = g.createLinearGradient(0, cy - 300, 0, cy)
    beam.addColorStop(0, "rgba(21,98,184,0)")
    beam.addColorStop(1, violet ? "rgba(84,37,172,0.55)" : "rgba(58,158,240,0.5)")
    g.fillStyle = beam
    g.beginPath(); g.moveTo(130, cy - 300); g.lineTo(410, cy - 300); g.lineTo(345, cy); g.lineTo(195, cy); g.closePath(); g.fill()
    const core = g.createRadialGradient(270, cy, 0, 270, cy, 200)
    core.addColorStop(0, "rgba(159,232,255," + 0.95 * pulse * 0.9 + ")")
    core.addColorStop(0.3, violet ? "rgba(84,37,172,0.7)" : "rgba(21,98,184,0.7)")
    core.addColorStop(1, "rgba(0,0,0,0)")
    g.save(); g.translate(270, cy); g.scale(1, 0.3); g.translate(-270, -cy); g.fillStyle = core; g.beginPath(); g.arc(270, cy, 220, 0, 7); g.fill(); g.restore()
    const rings = [[225, 3, 0.9], [200, 7, 0.55], [165, 2, 0.8], [120, 4, 0.7], [75, 2, 0.9]]
    rings.forEach((r, i) => {
        g.strokeStyle = violet && i % 2 ? "#8b5cf6" : i % 2 ? COL.blue : COL.bright
        g.globalAlpha = power * r[2]
        g.lineWidth = r[1]
        g.shadowColor = COL.bright
        g.shadowBlur = 18
        g.beginPath(); g.ellipse(270, cy + i * 3, r[0] * pulse, r[0] * 0.24 * pulse, 0, 0, 7); g.stroke()
        g.setLineDash([14, 22]); g.lineDashOffset = (i % 2 ? 1 : -1) * t * 40
        g.beginPath(); g.ellipse(270, cy + 12 + i * 3, r[0] * 0.93, r[0] * 0.22, 0, 0, 7); g.stroke()
        g.setLineDash([])
    })
    g.shadowBlur = 0
    for (let i = 0; i < 9; i++) {
        const x = 90 + i * 45 + Math.sin(i * 7) * 8
        const len = 90 + ((i * 53) % 110)
        const grd = g.createLinearGradient(0, cy + 55, 0, cy + 55 + len)
        grd.addColorStop(0, "rgba(58,158,240,0.5)")
        grd.addColorStop(1, "rgba(58,158,240,0)")
        g.globalAlpha = power * (0.4 + 0.3 * Math.sin(t * 2 + i))
        g.fillStyle = grd
        g.fillRect(x, cy + 55, 5 + (i % 3) * 3, len)
    }
    g.restore()
}

function chevrons(g: any, x: number, y: number) {
    g.fillStyle = COL.cyan
    for (let k = 0; k < 2; k++) { const o = x + k * 14; g.beginPath(); g.moveTo(o, y - 10); g.lineTo(o + 11, y - 10); g.lineTo(o + 20, y); g.lineTo(o + 11, y + 10); g.lineTo(o, y + 10); g.lineTo(o + 9, y); g.closePath(); g.fill() }
}

function build(small: boolean) {
    const textures = [0, 1, 2, 3].map(panelTexture)
    const title = make(W, 420)
    const tg: any = title.getContext("2d")
    const drawTitle = (g: any) => {
        g.textAlign = "center"
        g.textBaseline = "middle"
        const lines = ["TREZEX", "MEGÉRKEZETT"]
        lines.forEach((line, i) => {
            const size = fitFont(g, line, 800, i ? 70 : 96, HEAD, 470)
            const y = 150 + i * 98
            for (let d = 14; d > 0; d--) { g.fillStyle = d > 8 ? "#041a4a" : COL.blue; g.fillText(line, 270 + d * 0.7, y + d) }
            const grd = g.createLinearGradient(0, y - size / 2, 0, y + size / 2)
            grd.addColorStop(0, "#FFFFFF"); grd.addColorStop(0.55, COL.glow); grd.addColorStop(1, COL.bright)
            g.shadowColor = COL.cyan; g.shadowBlur = 26
            g.fillStyle = grd; g.fillText(line, 270, y)
            g.shadowBlur = 0
            g.lineWidth = 1.5; g.strokeStyle = "#FFFFFF"; g.strokeText(line, 270, y)
        })
    }
    drawTitle(tg)
    const mask = make(W, 420)
    const mg: any = mask.getContext("2d")
    mg.textAlign = "center"; mg.textBaseline = "middle"; mg.fillStyle = "#fff"
    fitFont(mg, "TREZEX", 800, 96, HEAD, 470); mg.fillText("TREZEX", 270, 150)
    fitFont(mg, "MEGÉRKEZETT", 800, 70, HEAD, 470); mg.fillText("MEGÉRKEZETT", 270, 248)
    const data = mg.getImageData(0, 0, W, 420).data
    const targets: number[][] = []
    const step = small ? 9 : 6
    for (let y = 0; y < 420; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) targets.push([x, y])
    const r = seeded(7)
    const parts = targets.map((p) => ({ tx: p[0], ty: p[1], vx: (r() - 0.5) * 520, vy: -250 - r() * 700, d: r() * 0.35, s: 1 + r() * 3.2, c: r() }))
    const smoke = Array.from({ length: small ? 18 : 34 }, () => ({ x: (r() - 0.5) * 120, vx: (r() - 0.5) * 200, vy: -90 - r() * 260, d: r() * 0.9, s: 40 + r() * 90 }))
    const puff = make(128, 128)
    const pg: any = puff.getContext("2d")
    const pgr = pg.createRadialGradient(64, 64, 0, 64, 64, 64)
    pgr.addColorStop(0, "rgba(150,215,255,0.55)"); pgr.addColorStop(0.5, "rgba(58,130,240,0.22)"); pgr.addColorStop(1, "rgba(0,0,0,0)")
    pg.fillStyle = pgr; pg.fillRect(0, 0, 128, 128)
    const chrome = make(W, 200)
    const cg: any = chrome.getContext("2d")
    cg.textAlign = "center"; cg.textBaseline = "middle"
    fitFont(cg, "TREZEX", 800, 100, HEAD, 460)
    const cgr = cg.createLinearGradient(0, 50, 0, 150)
    cgr.addColorStop(0, "#ffffff"); cgr.addColorStop(0.48, "#d9e2ee"); cgr.addColorStop(0.52, "#6b7890"); cgr.addColorStop(1, "#f4f7fb")
    cg.fillStyle = cgr; cg.fillText("TREZEX", 270, 100)
    return { textures, title, parts, smoke, puff, chrome }
}

function draw(g: any, t: number, A: any) {
    g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0)
    g.globalAlpha = 1
    g.globalCompositeOperation = "source-over"
    g.fillStyle = "#000000"
    g.fillRect(0, 0, W, H)
    g.textBaseline = "alphabetic"

    if (t < 11) {
        const out = 1 - prog(t, 10.6, 11)
        pedestal(g, t, 700, easeOut(prog(t, 0.15, 0.7)) * out, false)
        if (t > 0.18) {
            const rise = easeIO(prog(t, 0.3, 1.1))
            const pitch = -1.46 * (1 - rise)
            const cy = lerp(640, 400, rise) + Math.sin(t * 1.7) * 6 * rise
            let yaw = 0
            if (t > 1.25 && t < 2.55) yaw = Math.sin(prog(t, 1.25, 2.55) * Math.PI) * 0.82
            if (t > 2.55) yaw = Math.sin((t - 2.55) * 1.5) * 0.13
            let index = 0
            let mirror = false
            let flip = -1
            const flips = [[3.5, 4.5], [5.9, 6.9], [8.25, 9.25]]
            for (let i = 0; i < flips.length; i++) {
                const p = prog(t, flips[i][0], flips[i][1])
                if (p >= 1) index = i + 1
                else if (p > 0) {
                    flip = p
                    const a = easeIO(p) * Math.PI
                    index = a > Math.PI / 2 ? i + 1 : i
                    yaw = a > Math.PI / 2 ? a - Math.PI : a
                }
            }
            if (t > 10.6) yaw = easeIO(prog(t, 10.6, 11)) * 1.54
            const sats = (front: boolean) => {
                if (flip < 0) return
                for (let k = 0; k < 4; k++) {
                    const a = flip * Math.PI * 1.6 + (k * Math.PI) / 2
                    if (Math.sin(a) > 0 !== front) continue
                    const sc = 1 + Math.sin(a) * 0.3
                    const x = 270 + Math.cos(a) * 235
                    const y = cy - 80 + k * 55 + Math.sin(a) * 30
                    g.save()
                    g.globalAlpha = Math.sin(flip * Math.PI)
                    g.shadowColor = COL.bright; g.shadowBlur = 18
                    g.drawImage(A.textures[(index + k) % 4], 180, 90, 628, 450, x - 48 * sc, y - 34 * sc, 96 * sc, 68 * sc)
                    g.strokeStyle = COL.glow; g.lineWidth = 1.5; g.strokeRect(x - 48 * sc, y - 34 * sc, 96 * sc, 68 * sc)
                    g.restore()
                }
            }
            sats(false)
            g.save()
            g.globalAlpha = easeOut(prog(t, 0.18, 0.4)) * out
            panel(g, A.textures[index], yaw, pitch, 270, cy, 430, 410, mirror)
            g.restore()
            sats(true)
        }
    }

    if (t >= 10.85 && t < 13.05) {
        g.save()
        g.globalAlpha = 1 - prog(t, 12.65, 13)
        const items = ["MAGYAR KIADÁS", "EXTRA KEDVEZMÉNY", "HÁROM KÁRTYA", "EGY ALKALMAZÁS"]
        g.textAlign = "left"
        g.textBaseline = "middle"
        items.forEach((s, i) => {
            const start = 10.9 + i * 0.38
            if (t < start) return
            const n = Math.ceil(prog(t, start, start + 0.45) * s.length)
            const y = 350 + i * 78
            chevrons(g, 70, y)
            g.fillStyle = "#FFFFFF"
            g.font = "300 28px " + BODY
            if ("letterSpacing" in g) g.letterSpacing = "3px"
            g.fillText(s.slice(0, n), 125, y)
            if ("letterSpacing" in g) g.letterSpacing = "0px"
        })
        g.restore()
    }

    if (t >= 13 && t < 18.45) {
        const dim = 1 - prog(t, 17.4, 18.4)
        g.save()
        pedestal(g, t, 750, easeOut(prog(t, 13, 13.35)) * dim, true)
        g.globalCompositeOperation = "lighter"
        A.smoke.forEach((s: any) => {
            const tau = t - 13.2 - s.d * (s.d > 0.45 ? 2.2 : 1)
            if (tau < 0) return
            const life = tau % 3.2
            const size = s.s * (0.5 + life * 0.9)
            g.globalAlpha = clamp(life * 4) * clamp(1 - life / 3.2) * 0.75 * dim
            const x = 270 + s.x + s.vx * (1 - Math.exp(-life)) 
            const y = 735 + s.vy * (1 - Math.exp(-life * 1.2))
            g.drawImage(A.puff, x - size, y - size, size * 2, size * 2)
        })
        const gather = easeIO(prog(t, 13.75, 14.8))
        const solid = prog(t, 14.45, 15)
        const float = Math.sin((t - 14) * 1.6) * 7
        A.parts.forEach((p: any) => {
            const tau = t - 13.15 - p.d
            if (tau < 0) return
            const e = (1 - Math.exp(-2.2 * tau)) / 2.2
            const bx = 270 + p.vx * e
            const by = 740 + p.vy * e + 90 * tau * tau
            const x = lerp(bx, p.tx, gather)
            const y = lerp(by, p.ty + 170 + float, gather)
            g.globalAlpha = dim * (1 - solid * 0.92)
            g.fillStyle = p.c > 0.66 ? "#FFFFFF" : p.c > 0.33 ? COL.glow : COL.bright
            const s = p.s * (1 + (1 - gather))
            g.fillRect(x - s / 2, y - s / 2, s, s)
        })
        if (t > 14.9) {
            for (let k = 0; k < 4; k++) {
                g.globalAlpha = 0.24 * prog(t, 14.9, 15.5) * dim
                g.strokeStyle = k % 2 ? "#8b5cf6" : COL.cyan
                g.lineCap = "round"
                for (let w = 0; w < 3; w++) {
                    g.lineWidth = 26 - w * 10
                    g.beginPath()
                    for (let i = 0; i <= 40; i++) {
                        const u = i / 40
                        const x = -40 + u * 620
                        const y = 270 + k * 125 + Math.sin(u * 6 + t * 1.5 + k * 1.7) * 55 + Math.sin(u * 13 - t * 2) * 14
                        if (i) g.lineTo(x, y); else g.moveTo(x, y)
                    }
                    g.stroke()
                }
            }
        }
        g.globalCompositeOperation = "source-over"
        g.globalAlpha = solid * dim
        g.translate(270, 390 + float)
        g.transform(1, -0.07, 0, 1, 0, 0)
        const z = 1 + prog(t, 15, 17.4) * 0.05
        g.scale(z, z)
        g.drawImage(A.title, -270, -220)
        g.restore()
        const badge = easeOut(prog(t, 16.35, 16.9)) * dim
        if (badge > 0) {
            g.save()
            g.globalAlpha = badge
            g.translate(270, 540 + (1 - badge) * 20)
            rr(g, -140, -28, 280, 56, 8)
            g.fillStyle = "rgba(2,7,27,0.85)"; g.fill()
            g.strokeStyle = COL.cyan; g.lineWidth = 2; g.stroke()
            g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"
            g.font = "500 22px " + BODY; g.fillText("Magyar kiadás", 0, 1)
            g.restore()
        }
    }

    if (t >= 18.4) {
        const p = prog(t, 18.4, 19.45)
        const e = easeOut(p)
        const scale = lerp(7.5, 1, e)
        const cy = lerp(520, 330, easeIO(prog(t, 18.9, 19.5)))
        g.save()
        g.translate(270 + (1 - e) * -260, cy)
        g.rotate((1 - e) * -0.22)
        g.scale(scale, scale)
        const slices = 18
        const r = seeded(31)
        for (let i = 0; i < slices; i++) {
            const ox = (r() - 0.5) * 90 * (1 - e)
            const oy = (r() - 0.5) * 60 * (1 - e)
            const sw = W / slices
            g.drawImage(A.chrome, i * sw, 0, sw + 0.6, 200, -270 + i * sw + ox, -100 + oy, sw + 0.6, 200)
        }
        g.restore()
        g.textAlign = "center"
        g.textBaseline = "middle"
        const line = (txt: string, y: number, start: number, color: string, font: string) => {
            const a = easeOut(prog(t, start, start + 0.4))
            if (a <= 0) return
            g.globalAlpha = a
            g.fillStyle = color
            g.font = font
            g.fillText(txt, 270, y + (1 - a) * 16)
            g.globalAlpha = 1
        }
        line("Trezex alkalmazás", 440, 19.45, COL.cyan, "400 32px " + BODY)
        line("Magyar kiadás", 490, 19.65, COL.cyan, "400 32px " + BODY)
        line("Design koncepció, kitalált márka,", 600, 19.85, "#FFFFFF", "400 20px " + BODY)
        line("nem valós ajánlat", 630, 19.85, "#FFFFFF", "400 20px " + BODY)
    }
}

/**
 * Trezex motion film, 20.9 s, 9:16. Starts when half visible.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function TrezexFilm(props: { previewTime?: number; style?: React.CSSProperties }) {
    const { previewTime = 2.7, style } = props
    const isStatic = useIsStaticRenderer()
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const state = useRef({ t: 0, userPaused: false, visible: false, last: 0, raf: 0, assets: null as any, reduced: false })
    const [paused, setPaused] = useState(false)
    const [ended, setEnded] = useState(false)
    const control = useRef<any>({})

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const g = canvas.getContext("2d")
        if (!g) return
        const S = state.current
        let alive = true
        let observer: IntersectionObserver | null = null
        const small = !isStatic && window.innerWidth < 600
        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            const w = Math.max(270, Math.min(1080, Math.round((canvas.clientWidth || 428) * dpr)))
            canvas.width = w
            canvas.height = Math.round((w * H) / W)
            if (S.assets) draw(g, isStatic ? previewTime : S.reduced ? DUR : S.t, S.assets)
        }
        const loop = (now: number) => {
            S.raf = 0
            if (!alive || !S.visible || S.userPaused) return
            const dt = S.last ? Math.min((now - S.last) / 1000, 0.1) : 0
            S.last = now
            S.t = Math.min(S.t + dt, DUR)
            draw(g, S.t, S.assets)
            if (S.t >= DUR) { setEnded(true); return }
            S.raf = requestAnimationFrame(loop)
        }
        const start = () => { if (!S.raf && S.visible && !S.userPaused && !S.reduced && S.t < DUR) { S.last = 0; S.raf = requestAnimationFrame(loop) } }
        control.current = {
            toggle: () => { S.userPaused = !S.userPaused; setPaused(S.userPaused); if (!S.userPaused) start() },
            replay: () => { cancelAnimationFrame(S.raf); S.raf = 0; S.t = 0; S.userPaused = false; S.reduced = false; S.visible = true; setPaused(false); setEnded(false); draw(g, 0, S.assets); start() },
        }
        const init = () => {
            if (!alive) return
            S.assets = build(small)
            resize()
            if (isStatic) return
            S.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            if (S.reduced) { setEnded(true); draw(g, DUR, S.assets); return }
            observer = new IntersectionObserver((entries) => {
                const e = entries[0]
                S.visible = e.isIntersecting && e.intersectionRatio >= (S.t > 0 ? 0.15 : 0.5)
                if (S.visible) start()
            }, { threshold: [0, 0.15, 0.5, 0.75] })
            observer.observe(canvas)
        }
        if (isStatic) {
            init()
            const fonts: any = (document as any).fonts
            if (fonts) fonts.ready.then(() => { if (alive) init() })
        } else {
            const fonts: any = (document as any).fonts
            const wait = fonts ? Promise.all([fonts.load("800 60px Sora"), fonts.load("400 20px Inter"), fonts.load("300 28px Inter")]).catch(() => null) : Promise.resolve()
            Promise.race([wait, new Promise((res) => setTimeout(res, 1500))]).then(init)
        }
        window.addEventListener("resize", resize)
        return () => { alive = false; cancelAnimationFrame(S.raf); S.raf = 0; observer?.disconnect(); window.removeEventListener("resize", resize) }
    }, [isStatic, previewTime])

    const btn: React.CSSProperties = { font: "500 13px Inter, sans-serif", color: "#fff", background: "rgba(2,7,27,0.75)", border: "1px solid rgba(58,158,240,0.7)", borderRadius: 14, padding: "8px 14px", cursor: "pointer" }

    return (
        <div style={{ ...style, position: "relative", width: "100%", height: "100%", background: "#000" }}>
            <canvas ref={canvasRef} role="img" aria-label="Animált bemutató: a Trezex magyar kiadású piros-fehér-zöld kártyája és a három kártyából álló gyűjtemény." style={{ width: "100%", height: "100%", display: "block", objectFit: "contain" }} />
            {!isStatic && (
                <div style={{ position: "absolute", right: 10, bottom: 10, display: "flex", gap: 8 }}>
                    {!ended && <button type="button" style={btn} onClick={() => control.current.toggle?.()}>{paused ? "Lejátszás" : "Szünet"}</button>}
                    <button type="button" style={btn} onClick={() => control.current.replay?.()}>Újra</button>
                </div>
            )}
        </div>
    )
}

addPropertyControls(TrezexFilm, {
    previewTime: { type: ControlType.Number, title: "Preview s", min: 0, max: 20.9, step: 0.05, defaultValue: 2.7 },
})
