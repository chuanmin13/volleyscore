import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './style.css'
import App from './App'
import { getActiveFestival } from './utils/festival'

const festival = getActiveFestival()
if (festival === 'christmas') {
  document.body.classList.add('theme-christmas')
  const favicon = document.querySelector('link[rel="shortcut icon"]')
  if (favicon) favicon.href = '/favicon-christmas.svg'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
