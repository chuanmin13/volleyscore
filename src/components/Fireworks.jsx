import { useEffect, useState } from 'react'

const BURST_COLORS = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF9ECD', '#FFFFFF']
const DOT_COUNT = 18

const makeBurst = (id) => {
  const dots = Array.from({ length: DOT_COUNT }, (_, i) => {
    const angleRad = ((360 / DOT_COUNT) * i + (Math.random() * 16 - 8)) * (Math.PI / 180)
    const distance = 60 + Math.random() * 50
    return {
      id: `${id}-d${i}`,
      px: Math.cos(angleRad) * distance,
      py: Math.sin(angleRad) * distance,
      size: 4 + Math.random() * 7,
      color: BURST_COLORS[i % BURST_COLORS.length],
      delay: Math.random() * 0.2,
    }
  })
  return {
    id,
    left: `${20 + Math.random() * 60}%`,
    top: `${15 + Math.random() * 35}%`,
    dots,
  }
}

const Fireworks = ({ onDone }) => {
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [bursts] = useState(() => Array.from({ length: 2 + Math.floor(Math.random() * 2) }, (_, i) => makeBurst(i)))

  useEffect(() => {
    const timer = setTimeout(onDone, reducedMotion ? 650 : 2800)
    return () => clearTimeout(timer)
  }, [onDone, reducedMotion])

  return (
    <div className="fireworks-layer" aria-hidden="true">
      {bursts.map(burst => (
        <div key={burst.id} className="firework-burst" style={{ left: burst.left, top: burst.top }}>
          {reducedMotion
            ? <span className="firework-flash" style={{ backgroundColor: burst.dots[0].color }} />
            : burst.dots.map(d => (
              <span
                key={d.id}
                className="festive-particle festive-particle--dot"
                style={{
                  '--px': `${d.px}px`,
                  '--py': `${d.py}px`,
                  width: `${d.size}px`,
                  height: `${d.size}px`,
                  backgroundColor: d.color,
                  animationDelay: `${d.delay}s`,
                }}
              />
            ))}
        </div>
      ))}
    </div>
  )
}

export default Fireworks
