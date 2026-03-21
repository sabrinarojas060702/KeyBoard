export default function Sidebar({ isOpen, onClose, onSettings, onNavigate }) {
  return (
    <>
      <aside className="sidebar" style={{
        position: 'fixed', top: 0, left: isOpen ? 0 : -300, width: 300, height: '100vh',
        background: 'white', boxShadow: '4px 0 20px rgba(0,0,0,0.1)', zIndex: 2000,
        display: 'flex', flexDirection: 'column'
      }}>
        <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 24, borderBottom: '1px solid #e2e8f0' }}>
          <h2 className="sidebar-title" style={{ fontSize: 24, fontWeight: 700, color: '#2d3748' }}>Menú</h2>
          <button className="sidebar-close" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 24, color: '#a0aec0', cursor: 'pointer', padding: '4px 8px', borderRadius: 6 }}>✕</button>
        </div>
        <nav style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <SidebarItem onClick={() => { onNavigate('/'); onClose() }} icon={<TableIcon />} label="Modo Tabla" />
          <SidebarItem onClick={() => { onSettings(); onClose() }} icon={<SettingsIcon />} label="Configuración" />
          <SidebarItem onClick={() => { onNavigate('/weekly'); onClose() }} icon={<CalendarIcon />} label="Plan Semanal" />
        </nav>
      </aside>
      {isOpen && (
        <div onClick={onClose} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(2px)', zIndex: 1999
        }} />
      )}
    </>
  )
}

function SidebarItem({ onClick, icon, label }) {
  return (
    <button className="sidebar-item" onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px',
      background: 'white', border: 'none', borderRadius: 10, cursor: 'pointer',
      textAlign: 'left', fontSize: 16, color: '#2d3748', width: '100%', transition: 'all 0.2s'
    }}>
      <span className="sidebar-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, color: '#4a5568', flexShrink: 0 }}>{icon}</span>
      <span className="sidebar-text" style={{ fontWeight: 600 }}>{label}</span>
    </button>
  )
}

function TableIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="currentColor"><path d="M120-120v-720h720v720H120Zm80-400h560v-240H200v240Zm213 80v240h134v-240H413Zm-213 0v240h133v-240H200Zm347 240h133v-240H547v240Z"/></svg>
}

function SettingsIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="currentColor"><path d="m370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z"/></svg>
}

function CalendarIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="currentColor"><path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Zm280 240q-17 0-28.5-11.5T440-440q0-17 11.5-28.5T480-480q17 0 28.5 11.5T520-440q0 17-11.5 28.5T480-400Zm-160 0q-17 0-28.5-11.5T280-440q0-17 11.5-28.5T320-480q17 0 28.5 11.5T360-440q0 17-11.5 28.5T320-400Zm320 0q-17 0-28.5-11.5T600-440q0-17 11.5-28.5T640-480q17 0 28.5 11.5T680-440q0 17-11.5 28.5T640-400ZM480-240q-17 0-28.5-11.5T440-280q0-17 11.5-28.5T480-320q17 0 28.5 11.5T520-280q0 17-11.5 28.5T480-240Zm-160 0q-17 0-28.5-11.5T280-280q0-17 11.5-28.5T320-320q17 0 28.5 11.5T360-280q0 17-11.5 28.5T320-240Zm320 0q-17 0-28.5-11.5T600-280q0-17 11.5-28.5T640-320q17 0 28.5 11.5T680-280q0 17-11.5 28.5T640-240Z"/></svg>
}
