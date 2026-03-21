import { useState, useEffect } from 'react'

const STORAGE_KEY = 'kiroSettings'

export const SYSTEM_COLORS = {
  default: { from: '#ebebebff', to: '#e1dae9ff', wave: '#cfcfcfc5' },
  pink:    { from: '#f8c7cfff', to: '#f5afbeff', wave: '#ffccd5' },
  blue:    { from: '#c1d2f7ff', to: '#b2c7faff', wave: '#98b6eeff' },
  orange:  { from: '#fcccb9ff', to: '#fdc0aaff', wave: '#f7ae8cff' }
}

export const FONT_SIZES = { small: '12px', medium: '14px', large: '16px', xlarge: '18px' }

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return { fontSize: 'medium', darkMode: false, systemColor: 'default', ...JSON.parse(saved) }
  } catch (e) {}
  return { fontSize: 'medium', darkMode: false, systemColor: 'default' }
}

function applySettings(cfg) {
  const root = document.documentElement
  root.style.setProperty('--card-font-size', FONT_SIZES[cfg.fontSize] || '14px')
  if (cfg.darkMode) {
    root.style.setProperty('--bg-from', '#1c1c36')
    root.style.setProperty('--bg-to', '#16213e')
    root.style.setProperty('--wave-color', '#2a2a4a')
    document.body.classList.add('dark-mode')
  } else {
    const col = SYSTEM_COLORS[cfg.systemColor] || SYSTEM_COLORS.default
    root.style.setProperty('--bg-from', col.from)
    root.style.setProperty('--bg-to', col.to)
    root.style.setProperty('--wave-color', col.wave)
    document.body.classList.remove('dark-mode')
  }
  root.classList.remove('dark-mode-early')
}

export function useSettingsStore() {
  const [cfg, setCfg] = useState(loadSettings)

  useEffect(() => {
    applySettings(cfg)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  }, [cfg])

  const setFontSize = (fontSize) => setCfg(s => ({ ...s, fontSize }))
  const setDarkMode = (darkMode) => setCfg(s => ({ ...s, darkMode }))
  const setSystemColor = (systemColor) => setCfg(s => ({ ...s, systemColor }))

  return { cfg, setFontSize, setDarkMode, setSystemColor }
}
