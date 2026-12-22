import { useRef, useState } from 'react'

const LIGHTS = [
  { x: 50, y: 42, color: '#A52A3A', delay: 0 },
  { x: 32, y: 60, color: '#C59A48', delay: 0.4 },
  { x: 68, y: 60, color: '#FFF5E6', delay: 0.8 },
  { x: 24, y: 85, color: '#FFF5E6', delay: 0.2 },
  { x: 50, y: 85, color: '#A52A3A', delay: 0.6 },
  { x: 76, y: 85, color: '#C59A48', delay: 1 },
]

const SPIN_DURATION = 3000

const FestiveMascot = () => {
  const [spinning, setSpinning] = useState(false)
  const [gingerbreadRun, setGingerbreadRun] = useState(0)
  const spinTimeoutRef = useRef(null)

  const handleTreeClick = () => {
    setGingerbreadRun(r => r + 1)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || spinning) return

    setSpinning(true)
    clearTimeout(spinTimeoutRef.current)
    spinTimeoutRef.current = setTimeout(() => setSpinning(false), SPIN_DURATION)
  }

  return (
    <div
      className="festive-mascot"
      role="button"
      tabIndex={0}
      aria-label="點擊聖誕樹"
      onClick={handleTreeClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleTreeClick() }}
    >
      <div
        key={`gb-${gingerbreadRun}`}
        className={`festive-gingerbread${gingerbreadRun > 0 ? ' festive-gingerbread--run' : ''}`}
        aria-hidden="true"
      >
        <div className="festive-gingerbread-scale">
          <div className="gingerbread-man">
            <div className="head">
              <div className="eyebrow eyebrow--left" />
              <div className="eyebrow eyebrow--right" />
              <div className="eye eye--left" />
              <div className="eye eye--right" />
              <div className="mouth">
                <div className="mouth__lower-lip" />
                <div className="mouth__left-lip" />
                <div className="mouth__right-lip" />
                <div className="mouth__upper-lip" />
              </div>
            </div>
            <div className="body">
              <div className="arm arm--left" />
              <div className="arm arm--right" />
              <div className="leg leg--left" />
              <div className="leg leg--right" />
              <div className="belt" />
              <div className="button button--top" />
              <div className="button button--bottom" />
            </div>
          </div>
        </div>
      </div>
      <svg className="festive-tree" viewBox="0 0 100 130" width="120" height="156">
        <polygon points="50,10 24,52 76,52" fill="#4e986c87" />
        <polygon points="50,34 16,76 84,76" fill="#3a8456" />
        <polygon points="50,58 10,105 90,105" fill="#2d6b47" />
        <rect x="42" y="105" width="16" height="18" fill="#6b4226" />
        {LIGHTS.map((light, i) => (
          <circle
            key={i}
            cx={light.x}
            cy={light.y}
            r="3.4"
            fill={light.color}
            className="festive-light"
            style={{ animationDelay: `${light.delay}s` }}
          />
        ))}
      </svg>
      <span className={`festive-star${spinning ? ' festive-star--spin' : ''}`}>★</span>
    </div>
  )
}

export default FestiveMascot
