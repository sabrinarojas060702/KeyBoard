import { useState, useRef, useEffect } from 'react'
import TaskCard from './TaskCard'

export const COLUMN_COLORS = {
  default: 'rgba(255, 255, 255, 0.47)',
  red:     'rgb(237 47 47 / 17%)',
  green:   'rgb(0 255 22 / 17%)',
  blue:    'rgb(0 159 255 / 17%)',
  orange:  'rgb(255 77 7 / 17%)'
}

export default function Column({ column, tasks, isDarkMode, onAddTask, onUpdateTask, onDeleteTask, onColorChange, onUpdateTitle, onDeleteColumn, onColumnColorChange, onDragStart, onDragEnd, onDragOver, onDrop, onTaskDragStart, onTaskDragEnd, onTaskDragOver, onTaskDrop }) {
  const [showColorPicker, setShowColorPicker] = useState(false)
  const colorKey = column.color || 'default'
  const bgColor = COLUMN_COLORS[colorKey]
  const colBg = isDarkMode ? (colorKey !== 'default' ? bgColor : '#1e1e2e') : bgColor

  // Close picker on outside click
  useEffect(() => {
    if (!showColorPicker) return
    const handler = () => setShowColorPicker(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [showColorPicker])

  return (
    <div
      className="column"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      style={{
        background: colBg, backdropFilter: 'blur(11px)', borderRadius: 12,
        padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex', flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div className="column-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '2px solid #ffffff', gap: 10, cursor: 'grab' }}>
        <input
          type="text"
          className="column-title"
          defaultValue={column.title}
          onBlur={e => onUpdateTitle(e.target.value)}
          style={{ fontSize: 16, fontWeight: 700, color: '#2d3748', flex: 1, padding: '4px 8px', border: '2px solid transparent', borderRadius: 4, outline: 'none', background: 'rgba(243,244,245,0.46)' }}
        />
        <button onClick={onDeleteColumn} style={{
          background: 'none', border: 'none', cursor: 'pointer', width: 35, height: 35,
          backgroundImage: 'url(/nota.png)', backgroundRepeat: 'no-repeat', backgroundSize: '40%', backgroundPosition: 'center',
          borderRadius: 4, fontSize: 16, color: '#a0aec0'
        }}>✕</button>
      </div>

      {/* Tasks */}
      <div
        className="tasks-container"
        data-column-id={column.id}
        onDragOver={onTaskDragOver}
        onDrop={onTaskDrop}
        style={{ flex: 1, minHeight: 100, display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={content => onUpdateTask(task.id, content)}
            onDelete={() => onDeleteTask(task.id)}
            onColorChange={color => onColorChange(task.id, color)}
            onDragStart={e => onTaskDragStart(e, task.id, column.id)}
            onDragEnd={onTaskDragEnd}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="column-footer" style={{ display: 'flex', alignItems: 'stretch', gap: 10, marginTop: 12 }}>
        <button className="add-task-btn" onClick={onAddTask} style={{
          flex: '0 0 85%', background: '#f7fafc', border: '2px dashed #cbd5e0', color: '#4a5568',
          padding: '10px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600
        }}>+ Añadir Tarea</button>

        <div className="add-task-box" onClick={e => { e.stopPropagation(); setShowColorPicker(p => !p) }}
          style={{ flex: '0 0 calc(17% - 8px)', borderRadius: 8, background: bgColor, border: '1.5px solid rgba(0,0,0,0.1)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', position: 'relative', cursor: 'pointer' }}>
          {showColorPicker && (
            <div className="column-color-popup" onClick={e => e.stopPropagation()}>
              {Object.entries(COLUMN_COLORS).map(([key, val]) => (
                <button key={key}
                  className={`column-color-swatch${colorKey === key ? ' active' : ''}`}
                  onClick={() => { onColumnColorChange(key); setShowColorPicker(false) }}
                  style={{
                    width: 26, height: 26, borderRadius: 6, background: val, cursor: 'pointer',
                    border: colorKey === key ? '1.5px solid #2d3748' : '1.5px solid rgba(0,0,0,0.15)',
                    transform: colorKey === key ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s'
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
