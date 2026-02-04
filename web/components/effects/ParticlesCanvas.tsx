'use client'

import { useEffect, useRef } from 'react'

type Dot = { x: number; y: number; vx: number; vy: number; r: number; a: number }

export function ParticlesCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const c = canvas
    const g = ctx

    let raf = 0
    let w = 0
    let h = 0

    const dots: Dot[] = []
    const max = 70

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = c.clientWidth
      h = c.clientHeight
      c.width = Math.floor(w * dpr)
      c.height = Math.floor(h * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function seed() {
      dots.length = 0
      for (let i = 0; i < max; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: 1 + Math.random() * 2,
          a: 0.15 + Math.random() * 0.25
        })
      }
    }

    function step() {
      g.clearRect(0, 0, w, h)
      g.fillStyle = 'rgba(255,255,255,0.55)'
      for (const d of dots) {
        d.x += d.vx
        d.y += d.vy
        if (d.x < -20) d.x = w + 20
        if (d.x > w + 20) d.x = -20
        if (d.y < -20) d.y = h + 20
        if (d.y > h + 20) d.y = -20
        g.globalAlpha = d.a
        g.beginPath()
        g.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        g.fill()
      }
      g.globalAlpha = 1
      raf = window.requestAnimationFrame(step)
    }

    resize()
    seed()
    step()

    const ro = new ResizeObserver(() => {
      resize()
      seed()
    })
    ro.observe(c)

    return () => {
      ro.disconnect()
      window.cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className={className} />
}
