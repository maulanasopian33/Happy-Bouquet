// Satuan koordinat pita mengikuti viewBox 1000 × 300.
export function ribbonCurve(seconds: number) {
  const t = Math.min(Math.max(seconds, 0), 1.35)
  const spring = 1 - Math.exp(-11 * t)
  const tip = 500 - 76 * spring - 148 * t * t
  const drop = 378 * t * t - 14 * spring
  const ripple = Math.sin(14 * t) * 41 * spring * Math.exp(-1.3 * t)
  return `M -55 96 C 85 ${84 + ripple} ${tip * .75} ${117 - ripple + drop * .32} ${tip} ${117 + drop}`
}

export function pullDistance(start: number, current: number, height: number) {
  return Math.min(1, Math.max(0, (start - current) / Math.max(44, height * .2)))
}

// Letupan dari titik potong. Hambatan memperlambat sebaran dan gravitasi menarik kelopak turun.
export function releaseRibbon(path: SVGPathElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  const { width, height, top } = canvas.getBoundingClientRect()
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio
  context?.scale(ratio, ratio)
  const originY = path.ownerSVGElement!.getBoundingClientRect()
  const y = originY.top - top + originY.height * .39
  const scale = Math.min(width / 880, height / 750, 1.3)
  const colors = ['#f6e291', '#d4af37', '#fff5d4', '#c79744', '#f1cba9']
  const petals = Array.from({ length: width < 600 ? 42 : 78 }, (_, i) => ({
    vx: (i % 2 ? 1 : -1) * (70 + Math.random() * 720) * scale,
    vy: (180 + Math.random() * 805) * Math.min(1.15, height / 790),
    rotation: Math.random() * Math.PI,
    spin: 3 + Math.random() * 6,
    size: 2 + Math.random() * 6,
    color: colors[i % colors.length]!,
  }))
  let frame = 0
  const start = performance.now()
  function draw(now: number) {
    const t = Math.max(0, (now - start) / 1000)
    if (t < 1.4) path.setAttribute('d', ribbonCurve(t))
    if (context) {
      context.clearRect(0, 0, width, height)
      const travel = (1 - Math.exp(-1.45 * t)) / 1.45
      context.globalAlpha = Math.max(0, Math.min(1, (2.9 - t) * 1.7))
      for (const p of petals) {
        const yaw = p.spin * t + p.rotation
        const px = width / 2 + p.vx * travel + Math.sin(yaw) * 12 * t
        const py = y - p.vy * travel + 850 * (t - travel)
        if (py > height + 12 || py < -12) continue
        context.save()
        context.translate(px, py)
        context.rotate(yaw)
        context.scale(Math.cos(yaw * .78), 1)
        context.fillStyle = p.color
        context.beginPath()
        context.ellipse(0, 0, p.size * .52, p.size, 0, 0, Math.PI * 2)
        context.fill()
        context.restore()
      }
    }
    if (t < 2.95) frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}
