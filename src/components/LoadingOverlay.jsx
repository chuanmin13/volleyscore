import volleyballUrl from '../assets/volleyball.svg'
import { getActiveFestival } from '../utils/festival'

const isChristmas = getActiveFestival() === 'christmas'

const LoadingOverlay = () => (
  <div className="loading-overlay">
    <div className="loading-ball-wrap">
      <img
        className="loading-ball"
        src={volleyballUrl}
        alt="loading"
        width={80}
        height={80}
      />
      {isChristmas && (
        <svg
          className="loading-antlers"
          viewBox="0 0 240 160"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-label="Antlers"
        >
          <path d="M110 142 C82 138 56 122 44 96 C34 74 30 48 22 28" />
          <path d="M62 118 C52 104 48 90 50 72" />
          <path d="M44 96 C30 92 20 84 14 74" />
          <path d="M35 66 C44 56 54 50 66 48" />
          <path d="M29 46 C36 32 46 22 58 18" />
          <path d="M130 142 C158 138 184 122 196 96 C206 74 210 48 218 28" />
          <path d="M178 118 C188 104 192 90 190 72" />
          <path d="M196 96 C210 92 220 84 226 74" />
          <path d="M205 66 C196 56 186 50 174 48" />
          <path d="M211 46 C204 32 194 22 182 18" />
        </svg>
      )}
    </div>
  </div>
)

export default LoadingOverlay
