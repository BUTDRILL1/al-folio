/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useRef } from "react"

export type TiltStackCard = {
  title: string
  /** Company or organization subtitle */
  company?: string
  /** Small line above/beside the logo, e.g. "Jul 2025 – Present" */
  kicker?: string
  /** Official company logo path */
  logo?: string
  logoAlt?: string
  /** Compact brand label rendered next to the logo badge */
  logoLabel?: string
  description: string
  /** Key bullet highlights */
  bullets?: string[]
  image: string
  alt?: string
  /** Short chips under the copy. */
  tags?: string[]
  /** Big figure on the right, e.g. "12+ Mos" or "60% Faster" */
  price?: string
  priceNote?: string
  cta?: string
  href?: string
  /** Tint for the chip dots and the button. */
  accent?: string
}

export type TiltStackScrollProps = {
  cards: TiltStackCard[]
  eyebrow?: string
  heading?: string
  /** Height of the sticky stage; the section scrolls one stage per card. */
  height?: string
  /** Settle on the nearest card when scrolling stops. */
  snap?: boolean
  className?: string
}

// #region pose
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export type Pose = { y: number; scale: number; rx: number; rz: number; shade: number; opacity: number }

export function pose(p: number, i: number, reduced: boolean): Pose {
  const enter = i === 0 ? 1 : clamp(p - (i - 1), 0, 1)
  const depth = clamp(p - i, 0, 3)
  if (reduced)
    return { y: 0, scale: 1, rx: 0, rz: 0, shade: Math.min(depth, 1) * 0.5, opacity: enter >= 1 ? 1 : enter }
  const e = easeOut(enter)
  return {
    y: (1 - e) * 130 - depth * 3.2,
    scale: (1 - depth * 0.07) * (0.9 + 0.1 * e),
    rx: (1 - e) * 22 - depth * 9,
    rz: (1 - e) * (i % 2 ? 5 : -5),
    shade: Math.min(depth, 2) * 0.34,
    opacity: depth > 2.6 ? clamp((3 - depth) / 0.4, 0, 1) : 1,
  }
}

export const toTransform = (q: Pose) =>
  "translate3d(0," +
  q.y.toFixed(3) +
  "%,0) perspective(1400px) rotateX(" +
  q.rx.toFixed(3) +
  "deg) rotateZ(" +
  q.rz.toFixed(3) +
  "deg) scale(" +
  q.scale.toFixed(4) +
  ")"

export const pad2 = (n: number) => (n < 10 ? "0" : "") + n
// #endregion

const MONO = 'var(--font-jetbrains-mono), ui-monospace, "SF Mono", Menlo, monospace'

const CSS =
  ".tss-track{position:relative;width:100%}" +
  ".tss-stage{position:sticky;top:0;display:flex;flex-direction:column;overflow:hidden;background:transparent;color:#f4f4f5;box-sizing:border-box;padding:clamp(72px,8vh,92px) 16px clamp(20px,4vh,36px)}" +
  ".tss-head{position:relative;z-index:5;width:100%;max-width:1080px;margin:0 auto 14px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px}" +
  ".tss-eyebrow{font:500 11px/1 " + MONO + ";letter-spacing:.2em;text-transform:uppercase;color:rgba(246,199,122,.9);margin:0 0 10px}" +
  ".tss-h{font:700 clamp(28px,4.5vw,50px)/1.02 var(--font-space-grotesk),system-ui,sans-serif;letter-spacing:-.025em;margin:0;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.45)}" +
  ".tss-h span{display:inline-block}" +
  ".tss-count{flex:none;font:500 12px/1 " + MONO + ";letter-spacing:.12em;color:rgba(255,255,255,.72);display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:999px;background:rgba(16,20,28,.45);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}" +
  ".tss-count b{font-weight:600;color:#fff;font-size:18px;letter-spacing:0}" +
  ".tss-rail{width:84px;height:2px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}" +
  ".tss-rail i{display:block;height:100%;width:100%;background:#f6c77a;transform-origin:0 50%;transform:scaleX(0)}" +
  ".tss-deck{position:relative;flex:1;width:100%;max-width:1080px;margin:clamp(14px,3vh,32px) auto 0;min-height:0}" +
  ".tss-card{position:absolute;inset:0;border-radius:30px;overflow:hidden;transform-origin:50% 0;will-change:transform;backface-visibility:hidden;background:#0c0e14;color:#fff;" +
  "border:1px solid rgba(255,255,255,.28);" +
  "box-shadow:inset 0 1.5px 1px rgba(255,255,255,.5),inset 0 -1px 1px rgba(255,255,255,.14),0 45px 90px -36px rgba(0,0,0,.72),0 18px 40px -20px rgba(0,0,0,.55)}" +
  ".tss-card>img.tss-bg{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block;transform:scale(1.04)}" +
  ".tss-card::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(95deg,rgba(8,10,16,.88) 0%,rgba(8,10,16,.68) 48%,rgba(8,10,16,.28) 100%),linear-gradient(0deg,rgba(8,10,16,.78) 0%,rgba(8,10,16,.18) 48%,rgba(8,10,16,.38) 100%)}" +
  ".tss-shade{position:absolute;inset:0;z-index:4;background:#05060a;opacity:0;pointer-events:none}" +
  ".tss-body{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(20px,3.2vw,40px)}" +
  ".tss-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}" +
  ".tss-num{font:600 clamp(44px,6.5vw,84px)/.85 var(--font-space-grotesk),system-ui,sans-serif;letter-spacing:-.04em;color:rgba(255,255,255,.9);font-variant-numeric:tabular-nums}" +
  ".tss-top-right{display:flex;flex-direction:column;align-items:flex-end;gap:10px}" +
  ".tss-logo-badge{display:inline-flex;align-items:center;gap:10px;padding:7px 13px;border-radius:16px;background:rgba(255,255,255,.88);backdrop-filter:blur(16px) saturate(180%);-webkit-backdrop-filter:blur(16px) saturate(180%);border:1px solid rgba(255,255,255,.95);box-shadow:inset 0 1px 0 #fff,0 10px 26px -8px rgba(0,0,0,.5);color:#0f172a}" +
  ".tss-logo-badge img{height:24px;width:auto;max-width:110px;object-fit:contain;display:block;border-radius:4px}" +
  ".tss-logo-label{font:700 11px/1 " + MONO + ";letter-spacing:.08em;text-transform:uppercase;color:#0f172a}" +
  ".tss-kick{font:500 11px/1 " + MONO + ";letter-spacing:.14em;text-transform:uppercase;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(16px) saturate(180%);-webkit-backdrop-filter:blur(16px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.45);white-space:nowrap;color:#fff}" +
  ".tss-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:24px}" +
  ".tss-copy{max-width:600px}" +
  ".tss-company{font:500 12px/1.2 " + MONO + ";letter-spacing:.12em;text-transform:uppercase;color:rgba(246,199,122,.95);margin:0 0 8px}" +
  ".tss-title{font:700 clamp(26px,3.8vw,46px)/1.02 var(--font-space-grotesk),system-ui,sans-serif;letter-spacing:-.025em;margin:0 0 12px;color:#fff}" +
  ".tss-desc{font:400 clamp(13px,1.2vw,15px)/1.55 var(--font-space-grotesk),system-ui,sans-serif;color:rgba(255,255,255,.84);margin:0 0 12px}" +
  ".tss-bullets{margin:0 0 14px;padding:0;list-style:none;display:grid;gap:6px}" +
  ".tss-bullets li{position:relative;padding-left:14px;font:400 13px/1.45 var(--font-space-grotesk),system-ui,sans-serif;color:rgba(255,255,255,.78)}" +
  ".tss-bullets li::before{content:'';position:absolute;left:0;top:7px;width:5px;height:5px;border-radius:50%;background:var(--tss-accent)}" +
  ".tss-tags{display:flex;flex-wrap:wrap;gap:7px;margin:0;padding:0;list-style:none}" +
  ".tss-tags li{display:flex;align-items:center;gap:6px;font:500 11px/1 " + MONO + ";padding:7px 11px;border-radius:999px;background:rgba(16,20,28,.55);border:1px solid rgba(255,255,255,.22);color:rgba(255,255,255,.92)}" +
  ".tss-tags li::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--tss-accent)}" +
  ".tss-buy{flex:none;text-align:right}" +
  ".tss-price{font:700 clamp(22px,2.6vw,34px)/1 var(--font-space-grotesk),system-ui,sans-serif;letter-spacing:-.02em;color:#fff}" +
  ".tss-note{display:block;font:500 11px/1 " + MONO + ";letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.68);margin:8px 0 0}" +
  "@media (max-width:768px){.tss-bullets{display:none}}" +
  "@media (max-width:640px){.tss-bottom{flex-direction:column;align-items:flex-start;gap:14px}.tss-buy{text-align:left}.tss-card::before{background:linear-gradient(0deg,rgba(8,10,16,.92) 0%,rgba(8,10,16,.68) 55%,rgba(8,10,16,.28) 100%)}.tss-desc{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.tss-head{flex-direction:column;align-items:flex-start;gap:12px}.tss-card{border-radius:24px}}"

export default function TiltStackScroll({
  cards,
  eyebrow = "Career Trajectory",
  heading = "Work Experience",
  height = "92svh",
  snap = false,
  className = "",
}: TiltStackScrollProps) {
  const track = useRef<HTMLDivElement | null>(null)
  const els = useRef<(HTMLElement | null)[]>([])
  const shades = useRef<(HTMLDivElement | null)[]>([])
  const count = useRef<HTMLElement | null>(null)
  const rail = useRef<HTMLElement | null>(null)
  const headWords = useRef<HTMLHeadingElement | null>(null)
  const n = cards.length

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reduced = mq.matches
    let last = -1
    let p = 0
    let rafId = 0

    const paint = () => {
      rafId = 0
      const elTrack = track.current
      if (elTrack) {
        const rect = elTrack.getBoundingClientRect()
        const scrollable = Math.max(1, rect.height - window.innerHeight)
        const progress = clamp(-rect.top / scrollable, 0, 1)
        p = progress * Math.max(n - 1, 0)
      }

      for (let i = 0; i < n; i++) {
        const el = els.current[i]
        if (!el) continue
        const q = pose(p, i, reduced)
        el.style.transform = toTransform(q)
        el.style.opacity = String(q.opacity)
        const sh = shades.current[i]
        if (sh) sh.style.opacity = String(q.shade)
      }
      const idx = Math.round(p)
      if (idx !== last && count.current) {
        last = idx
        count.current.textContent = pad2(idx + 1)
      }
      if (rail.current) {
        rail.current.style.transform = "scaleX(" + (n > 1 ? p / (n - 1) : 1).toFixed(4) + ")"
      }
    }

    const schedule = () => {
      if (rafId !== 0) return
      rafId = window.requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule, { passive: true })

    const onChange = () => {
      reduced = mq.matches
      schedule()
    }
    mq.addEventListener("change", onChange)

    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      mq.removeEventListener("change", onChange)
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
    }
  }, [n, snap])

  return (
    <div
      ref={track}
      className={"tss-track " + className}
      style={{ height: "calc(" + height + " * " + Math.max(n, 1) + ")" }}
    >
      <style>{CSS}</style>
      <section className="tss-stage" style={{ height }} aria-roledescription="carousel" aria-label={heading}>
        <header className="tss-head">
          <div>
            <p className="tss-eyebrow">{eyebrow}</p>
            <h2 className="tss-h" ref={headWords}>
              {heading.split(" ").map((w, i) => (
                <span key={i} style={{ overflow: "hidden", paddingBottom: 4 }}>
                  <span className="tss-w">{w}</span>
                  {"\u00a0"}
                </span>
              ))}
            </h2>
          </div>
          <div className="tss-count" aria-hidden="true">
            <b ref={count}>01</b> / {pad2(n)}
            <span className="tss-rail">
              <i ref={rail} />
            </span>
          </div>
        </header>
        <div className="tss-deck">
          {cards.map((c, i) => (
            <article
              key={c.title + i}
              className="tss-card"
              ref={(el) => {
                els.current[i] = el
              }}
              style={{ zIndex: i + 1, ["--tss-accent" as string]: c.accent ?? "#f6c77a" }}
              aria-roledescription="slide"
              aria-label={pad2(i + 1) + " of " + pad2(n) + ": " + c.title}
            >
              <img
                className="tss-bg"
                src={c.image}
                alt={c.alt ?? ""}
                draggable={false}
                loading={i < 2 ? "eager" : "lazy"}
              />
              <div className="tss-body">
                <div className="tss-top">
                  <span className="tss-num">{pad2(i + 1)}</span>
                  <div className="tss-top-right">
                    {c.logo && (
                      <div className="tss-logo-badge">
                        <img src={c.logo} alt={c.logoAlt ?? c.company ?? c.title} draggable={false} />
                        {c.logoLabel && <span className="tss-logo-label">{c.logoLabel}</span>}
                      </div>
                    )}
                    {c.kicker && <span className="tss-kick">{c.kicker}</span>}
                  </div>
                </div>
                <div className="tss-bottom">
                  <div className="tss-copy">
                    {c.company && <p className="tss-company">{c.company}</p>}
                    <h3 className="tss-title">{c.title}</h3>
                    <p className="tss-desc">{c.description}</p>
                    {c.bullets && c.bullets.length > 0 && (
                      <ul className="tss-bullets">
                        {c.bullets.slice(0, 2).map((b, bi) => (
                          <li key={bi}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {c.tags && c.tags.length > 0 && (
                      <ul className="tss-tags">
                        {c.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {(c.price || c.priceNote) && (
                    <div className="tss-buy">
                      {c.price && <div className="tss-price">{c.price}</div>}
                      {c.priceNote && <span className="tss-note">{c.priceNote}</span>}
                    </div>
                  )}
                </div>
              </div>
              <div
                className="tss-shade"
                ref={(el) => {
                  shades.current[i] = el
                }}
              />
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
