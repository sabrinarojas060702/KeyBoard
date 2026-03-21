import { SYSTEM_COLORS, FONT_SIZES } from '../store/useSettingsStore'

export default function SettingsModal({ cfg, onFontSize, onDarkMode, onSystemColor, onClose }) {
  return (
    <div className="modal-overlay-anim" style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)', zIndex: 3000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-box settings-modal" style={{ background: 'white', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', width: '90%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 24px 16px', borderBottom: '1px solid #e2e8f0' }}>
          <h2 className="modal-title" style={{ fontSize: 20, fontWeight: 700, color: '#2d3748' }}>Configuración</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 24, color: '#a0aec0', cursor: 'pointer', padding: '4px 8px', borderRadius: 6 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>

          {/* Font size */}
          <div className="settings-section">
            <p className="settings-label">Tamaño de fuente</p>
            <div className="settings-row">
              {Object.keys(FONT_SIZES).map(f => (
                <button key={f} className={`font-btn${cfg.fontSize === f ? ' active' : ''}`} data-font={f} onClick={() => onFontSize(f)}>
                  A<small>{{small:'pequeño',medium:'mediano',large:'grande',xlarge:'extra'}[f]}</small>
                </button>
              ))}
            </div>
          </div>

          {/* Dark mode */}
          <div className="settings-section">
            <p className="settings-label">Apariencia</p>
            <div className="settings-row">
              <label className="dark-toggle-label">
                <span>Modo oscuro</span>
                <div className="toggle-wrap">
                  <input type="checkbox" checked={cfg.darkMode} onChange={e => onDarkMode(e.target.checked)} />
                  <span className="toggle-slider"></span>
                </div>
              </label>
            </div>
          </div>

          {/* System color */}
          <div className="settings-section color-section-wrapper" style={{ opacity: cfg.darkMode ? 0.4 : 1 }}>
            <p className="settings-label">
              Color del sistema{' '}
              {cfg.darkMode && <span style={{ fontSize: 10, color: '#e53e3e', textTransform: 'none', fontWeight: 400 }}>(desactivado en modo oscuro)</span>}
            </p>
            <div className="settings-row color-row">
              {[
                { key: 'default', label: 'Default', bg: 'linear-gradient(135deg,#667eea,#764ba2)' },
                { key: 'pink',    label: 'Rosa',    bg: 'linear-gradient(135deg,#ff98aa,#ff6b8a)' },
                { key: 'blue',    label: 'Azul',    bg: 'linear-gradient(135deg,#98b9ff,#5a8aff)' },
                { key: 'orange',  label: 'Naranja', bg: 'linear-gradient(135deg,#ff9a73,#ff6b35)' },
              ].map(({ key, label, bg }) => (
                <button key={key} className={`sys-color-btn${cfg.systemColor === key ? ' active' : ''}`}
                  style={{ background: bg }} disabled={cfg.darkMode}
                  onClick={() => !cfg.darkMode && onSystemColor(key)}>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px 24px 24px' }}>
          <button onClick={onClose} style={{ background: '#f7fafc', color: '#4a5568', border: '1px solid #e2e8f0', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}
