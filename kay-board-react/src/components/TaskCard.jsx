import { useState, useRef, useEffect } from 'react'

export const TASK_COLORS = {
  default: '#ffffff',
  blue:    '#6ca2ffd0',
  green:   '#78ff6ccc',
  orange:  '#ff9b6cc9',
  purple:  '#b16cffcc',
  pink:    '#ff6c8cd3'
}

export default function TaskCard({ task, onUpdate, onDelete, onColorChange, onDragStart, onDragEnd }) {
  const [showPicker, setShowPicker] = useState(false)
  const textRef = useRef(null)
  const color = task.color || 'default'
  const bgColor = TASK_COLORS[color]

  // Close picker on outside click
  useEffect(() => {
    if (!showPicker) return
    const handler = () => setShowPicker(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [showPicker])

  return (
    <div
      className={`task-card${color === 'default' ? ' color-default' : ''}`}
      draggable
      data-task-id={task.id}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      style={{
        position: 'relative', background: bgColor, padding: 16, borderRadius: 8,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)', cursor: 'grab', border: '2px solid transparent',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div
          ref={textRef}
          className="task-text"
          contentEditable
          suppressContentEditableWarning
          onBlur={e => onUpdate(e.currentTarget.textContent)}
          onMouseDown={e => e.stopPropagation()}
          style={{ flex: 1, color: '#2d3748', lineHeight: 1.5, wordBreak: 'break-word', padding: 4, border: '1px solid transparent', borderRadius: 4, outline: 'none' }}
        >{task.content}</div>
        <button className="task-delete" onClick={e => { e.stopPropagation(); onDelete() }}
          style={{ background: 'none', border: 'none', color: '#cbd5e0', cursor: 'pointer', fontSize: 14, padding: '2px 4px', borderRadius: 4, flexShrink: 0 }}>✕</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginTop: 10 }}>
        <div
          className="color-dot"
          onClick={e => { e.stopPropagation(); setShowPicker(p => !p) }}
          style={{ width: 18, height: 18, borderRadius: '50%', background: bgColor, border: '2px solid rgba(0,0,0,0.12)', cursor: 'pointer', transition: 'transform 0.2s', flexShrink: 0 }}
        />
      </div>

      {showPicker && (
        <div className="color-picker-popup" onClick={e => e.stopPropagation()}>
          {Object.entries(TASK_COLORS).map(([key, val]) => (
            <button key={key}
              className={`color-swatch${color === key ? ' active' : ''}`}
              onClick={() => { onColorChange(key); setShowPicker(false) }}
              style={{
                width: 26, height: 26, borderRadius: '50%', background: val, cursor: 'pointer',
                border: color === key ? '2px solid #2d3748' : '2px solid transparent',
                transform: color === key ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s'
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
