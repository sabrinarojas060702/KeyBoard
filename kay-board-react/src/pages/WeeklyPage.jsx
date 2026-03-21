import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import SettingsModal from '../components/SettingsModal'
import { useWeeklyStore, DAYS, DAY_LABELS } from '../store/useWeeklyStore'
import { useSettingsStore } from '../store/useSettingsStore'

const WEEK_COLORS = {
  default: '#ffffff',
  blue:    '#6ca2ff',
  green:   '#78ff6c',
  orange:  '#ff9b6c',
  purple:  '#b16cff',
  pink:    '#ff6c8c'
}

export default function WeeklyPage() {
  const { state, addTask, updateTaskContent, updateTaskColor, deleteTask, moveTask } = useWeeklyStore()
  const { cfg, setFontSize, setDarkMode, setSystemColor } = useSettingsStore()
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [addModal, setAddModal] = useState(false)
  const [newDay, setNewDay] = useState('')
  const [newText, setNewText] = useState('')

  const dragTask = useRef({ taskId: null, fromDay: null })

  const totalTasks = Object.keys(state.tasks).length

  const handleAddTask = () => {
    if (!newDay || !newText.trim()) return
    addTask(newDay, newText.trim())
    setAddModal(false)
    setNewDay('')
    setNewText('')
  }

  const handleTaskDragStart = (taskId, fromDay) => {
    dragTask.current = { taskId, fromDay }
  }

  const handleTaskDragEnd = () => {
    document.querySelectorAll('.weekly-card.dragging').forEach(el => el.classList.remove('dragging'))
    document.querySelectorAll('.weekly-placeholder').forEach(el => el.remove())
    document.querySelectorAll('.day-tasks.drag-over').forEach(el => el.classList.remove('drag-over'))
    dragTask.current = { taskId: null, fromDay: null }
  }

  const handleDayDragOver = (e, day, containerRef) => {
    if (!dragTask.current.taskId) return
    e.preventDefault()
    const container = containerRef.current
    if (!container) return
    container.classList.add('drag-over')
    const after = getAfterElement(container, e.clientY)
    container.querySelectorAll('.weekly-placeholder').forEach(p => p.remove())
    const ph = document.createElement('div')
    ph.className = 'weekly-placeholder'
    if (after) container.insertBefore(ph, after)
    else container.appendChild(ph)
  }

  const handleDayDragLeave = (e, containerRef) => {
    const container = containerRef.current
    if (!container) return
    if (!container.contains(e.relatedTarget)) {
      container.classList.remove('drag-over')
      container.querySelectorAll('.weekly-placeholder').forEach(p => p.remove())
    }
  }

  const handleDayDrop = (e, day, containerRef) => {
    if (!dragTask.current.taskId) return
    e.preventDefault()
    const { taskId, fromDay } = dragTask.current
    const container = containerRef.current
    if (!container) return
    container.classList.remove('drag-over')
    container.querySelectorAll('.weekly-placeholder').forEach(p => p.remove())
    const after = getAfterElement(container, e.clientY)
    const afterTaskId = after?.dataset?.taskId || null
    moveTask(taskId, fromDay, day, afterTaskId)
    dragTask.current = { taskId: null, fromDay: null }
  }

  return (
    <div className="app" style={{ position: 'relative', maxWidth: '100%', minHeight: '100vh', padding: 20 }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onSettings={() => setSettingsOpen(true)} onNavigate={navigate} />

      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, padding: 20, background: 'rgba(255,255,255,0.95)', borderRadius: 10, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setSidebarOpen(true)} style={{ fontSize: 24, color: '#4a5568', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 6 }}>☰</button>
          <h1 style={{ color: '#2d3748', fontSize: 28, display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/nota.png" alt="" style={{ height: 50, width: 50 }} />
            Kay Board
          </h1>
        </div>
        <button onClick={() => setAddModal(true)} style={{ background: '#667eea', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>+ Añadir Tarea</button>
      </header>

      {totalTasks === 0 ? (
        <div className="empty-state empty-state-week">
          <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" height="72px" viewBox="0 -960 960 960" width="72px">
            <path d="M280-160v-441q0-33 24-56t57-23h439q33 0 56.5 23.5T880-600v320L680-80H360q-33 0-56.5-23.5T280-160ZM81-710q-6-33 13-59.5t52-32.5l434-77q33-6 59.5 13t32.5 52l10 54h-82l-7-40-433 77 40 226v279q-16-9-27.5-24T158-276L81-710Zm279 110v440h280v-160h160v-280H360Zm220 220Z"/>
          </svg>
          <p className="empty-text">No tienes ninguna tarea esta semana</p>
        </div>
      ) : (
        <div className="weekly-board">
          {DAYS.map(day => (
            <DayColumn
              key={day}
              day={day}
              tasks={(state.days[day]?.taskIds || []).map(id => state.tasks[id]).filter(Boolean)}
              isDarkMode={cfg.darkMode}
              onUpdateTask={updateTaskContent}
              onDeleteTask={deleteTask}
              onColorChange={updateTaskColor}
              onTaskDragStart={handleTaskDragStart}
              onTaskDragEnd={handleTaskDragEnd}
              onDayDragOver={handleDayDragOver}
              onDayDragLeave={handleDayDragLeave}
              onDayDrop={handleDayDrop}
            />
          ))}
        </div>
      )}

      {/* Add task modal */}
      {addModal && (
        <div className="modal-overlay-anim" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={e => { if (e.target === e.currentTarget) setAddModal(false) }}>
          <div className="modal-box" style={{ background: 'white', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', minWidth: 400, maxWidth: 500, width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 24px 16px', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#2d3748' }}>Nueva Tarea Semanal</h2>
              <button onClick={() => setAddModal(false)} style={{ background: 'none', border: 'none', fontSize: 24, color: '#a0aec0', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              <p style={{ color: '#4a5568', fontSize: 14, marginBottom: 16 }}>Selecciona el día y escribe la tarea:</p>
              <select value={newDay} onChange={e => setNewDay(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, marginBottom: 12, outline: 'none', fontFamily: 'inherit' }}>
                <option value="">-- Selecciona un día --</option>
                {DAYS.map(d => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
              </select>
              <input type="text" value={newText} onChange={e => setNewText(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleAddTask()}
                placeholder="Ej: Ir al gimnasio..."
                style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 24px 24px' }}>
              <button onClick={() => setAddModal(false)} style={{ background: '#f7fafc', color: '#4a5568', border: '1px solid #e2e8f0', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Cancelar</button>
              <button onClick={handleAddTask} style={{ background: '#667eea', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Añadir</button>
            </div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <SettingsModal cfg={cfg} onFontSize={setFontSize} onDarkMode={setDarkMode} onSystemColor={setSystemColor} onClose={() => setSettingsOpen(false)} />
      )}

      <div className="bg-wave">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
          <path fill="#cfcbcbda" fillOpacity="1" d="M0,128L20,112C40,96,80,64,120,85.3C160,107,200,181,240,197.3C280,213,320,171,360,181.3C400,192,440,256,480,250.7C520,245,560,171,600,122.7C640,75,680,53,720,64C760,75,800,117,840,128C880,139,920,117,960,144C1000,171,1040,245,1080,229.3C1120,213,1160,107,1200,85.3C1240,64,1280,128,1320,144C1360,160,1400,128,1420,112L1440,96L1440,320L1420,320C1400,320,1360,320,1320,320C1280,320,1240,320,1200,320C1160,320,1120,320,1080,320C1040,320,1000,320,960,320C920,320,880,320,840,320C800,320,760,320,720,320C680,320,640,320,600,320C560,320,520,320,480,320C440,320,400,320,360,320C320,320,280,320,240,320C200,320,160,320,120,320C80,320,40,320,20,320L0,320Z"/>
        </svg>
      </div>
    </div>
  )
}

function DayColumn({ day, tasks, isDarkMode, onUpdateTask, onDeleteTask, onColorChange, onTaskDragStart, onTaskDragEnd, onDayDragOver, onDayDragLeave, onDayDrop }) {
  const containerRef = useRef(null)

  return (
    <div className="day-column"
      onDragOver={e => onDayDragOver(e, day, containerRef)}
      onDragLeave={e => onDayDragLeave(e, containerRef)}
      onDrop={e => onDayDrop(e, day, containerRef)}>
      <div className="day-header">{DAY_LABELS[day]}</div>
      <div className="day-tasks" ref={containerRef}>
        {tasks.map(task => (
          <WeekCard key={task.id} task={task} isDarkMode={isDarkMode}
            onUpdate={content => onUpdateTask(task.id, content)}
            onDelete={() => onDeleteTask(task.id)}
            onColorChange={color => onColorChange(task.id, color)}
            onDragStart={() => { onTaskDragStart(task.id, day); }}
            onDragEnd={onTaskDragEnd}
          />
        ))}
      </div>
    </div>
  )
}

function WeekCard({ task, isDarkMode, onUpdate, onDelete, onColorChange, onDragStart, onDragEnd }) {
  const [showPicker, setShowPicker] = useState(false)
  const color = task.color || 'default'
  const bg = WEEK_COLORS[color]

  useEffect(() => {
    if (!showPicker) return
    const handler = () => setShowPicker(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [showPicker])

  return (
    <div className={`weekly-card${color === 'default' ? ' color-default' : ''}`}
      draggable
      data-task-id={task.id}
      onDragStart={e => { onDragStart(); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => e.target.classList.add('dragging'), 0) }}
      onDragEnd={e => { e.target.classList.remove('dragging'); onDragEnd() }}
      style={{ background: bg, borderRadius: 8, padding: '10px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)', cursor: 'grab', border: '2px solid transparent', position: 'relative', transition: 'all 0.2s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
        <div className="weekly-card-text" contentEditable suppressContentEditableWarning
          onBlur={e => onUpdate(e.currentTarget.textContent)}
          onMouseDown={e => e.stopPropagation()}
          style={{ flex: 1, color: '#2d3748', lineHeight: 1.4, outline: 'none', border: '1px solid transparent', borderRadius: 4, padding: '2px 4px' }}>
          {task.content}
        </div>
        <button className="weekly-card-delete" onClick={e => { e.stopPropagation(); onDelete() }}
          style={{ background: 'none', border: 'none', color: '#cbd5e0', cursor: 'pointer', fontSize: 14, padding: '2px 4px', borderRadius: 4, flexShrink: 0 }}>✕</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
        <div className="weekly-color-dot"
          onClick={e => { e.stopPropagation(); setShowPicker(p => !p) }}
          style={{ width: 14, height: 14, borderRadius: '50%', background: bg, border: '2px solid rgba(0,0,0,0.12)', cursor: 'pointer', transition: 'transform 0.2s' }} />
      </div>
      {showPicker && (
        <div className="weekly-color-popup" onClick={e => e.stopPropagation()}>
          {Object.entries(WEEK_COLORS).map(([key, val]) => (
            <button key={key}
              className={`weekly-color-swatch${color === key ? ' active' : ''}`}
              onClick={() => { onColorChange(key); setShowPicker(false) }}
              style={{ width: 22, height: 22, borderRadius: '50%', background: val, cursor: 'pointer', border: color === key ? '2px solid #2d3748' : '2px solid transparent', transform: color === key ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s' }} />
          ))}
        </div>
      )}
    </div>
  )
}

function getAfterElement(container, y) {
  const els = [...container.querySelectorAll('.weekly-card:not(.dragging)')]
  return els.reduce((closest, child) => {
    const box = child.getBoundingClientRect()
    const offset = y - box.top - box.height / 2
    if (offset < 0 && offset > closest.offset) return { offset, element: child }
    return closest
  }, { offset: Number.NEGATIVE_INFINITY }).element
}
