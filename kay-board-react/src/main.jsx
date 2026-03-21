import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Anti-FOUC: apply dark mode before first paint
;(function() {
  try {
    const s = JSON.parse(localStorage.getItem('kiroSettings') || '{}')
    const root = document.documentElement
    if (s.darkMode) {
      root.style.setProperty('--bg-from', '#1c1c36')
      root.style.setProperty('--bg-to', '#16213e')
      root.style.setProperty('--wave-color', '#2a2a4a')
      root.classList.add('dark-mode-early')
    } else {
      const COLORS = {
        default: ['#ebebebff','#e1dae9ff','#cfcfcfc5'],
        pink:    ['#f8c7cfff','#f5afbeff','#ffccd5'],
        blue:    ['#c1d2f7ff','#b2c7faff','#98b6eeff'],
        orange:  ['#fcccb9ff','#fdc0aaff','#f7ae8cff']
      }
      const c = COLORS[s.systemColor] || COLORS.default
      root.style.setProperty('--bg-from', c[0])
      root.style.setProperty('--bg-to', c[1])
      root.style.setProperty('--wave-color', c[2])
    }
  } catch(e) {}
})()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
