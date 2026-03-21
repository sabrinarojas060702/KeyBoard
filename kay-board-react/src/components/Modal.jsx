import { useEffect, useRef } from 'react'

export default function Modal({ title, message, inputPlaceholder, showInput = true, confirmText = 'Aceptar', confirmClass = 'btn-primary', onConfirm, onCancel, children }) {
  const inputRef = useRef(null)

  useEffect(() => {
    if (showInput && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100)
  }, [showInput])

  const handleConfirm = () => {
    if (showInput) onConfirm(inputRef.current?.value?.trim() || '')
    else onConfirm(true)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleConfirm()
  }

  return (
    <div className="modal-overlay-anim" style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="modal-box" style={{
        background: 'white', borderRadius: 16,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        minWidth: 400, maxWidth: 500, width: '90%'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 24px 16px', borderBottom: '1px solid #e2e8f0' }}>
          <h2 className="modal-title" style={{ fontSize: 20, fontWeight: 700, color: '#2d3748' }}>{title}</h2>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', fontSize: 24, color: '#a0aec0', cursor: 'pointer', padding: '4px 8px', borderRadius: 6 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>
          {message && <p className="modal-message" style={{ color: '#4a5568', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>{message}</p>}
          {children}
          {showInput && (
            <input ref={inputRef} type="text" placeholder={inputPlaceholder} onKeyPress={handleKey}
              style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit' }} />
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 24px 24px' }}>
          <button onClick={onCancel} style={{ background: '#f7fafc', color: '#4a5568', border: '1px solid #e2e8f0', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Cancelar</button>
          <button onClick={handleConfirm} className={confirmClass} style={confirmClass === 'btn-danger'
            ? { background: '#e53e3e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
            : { background: '#667eea', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
          }>{confirmText}</button>
        </div>
      </div>
    </div>
  )
}
