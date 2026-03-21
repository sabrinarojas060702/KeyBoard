import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Column from '../components/Column'
import Modal from '../components/Modal'
import Sidebar from '../components/Sidebar'
import SettingsModal from '../components/SettingsModal'
import { useKanbanStore } from '../store/useKanbanStore'
import { useSettingsStore } from '../store/useSettingsStore'

export default function KanbanPage() {
  const { state, addTask, updateTaskContent, updateTaskColor, deleteTask, addColumn, updateColumnTitle, updateColumnColor, deleteColumn, moveTask, reorderColumns } = useKanbanStore()
  const { cfg, setFontSize, setDarkMode, setSystemColor } = useSettingsStore()
  const navigate = useNavigate()

  const [modal, setModal] = useState(null) // { type, columnId?, taskId?, message?, title? }
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Drag state refs (avoid re-renders)
  const dragTask = useRef({ taskId: null, fromColumnId: null })
  const dragColumn = useRef({ columnId: null })
  const dragOverColumn = useRef(null)

  // --- Modal helpers ---
  const openAddColumn = () => setModal({ type: 'addColumn' })
  const openAddTask = (columnId) => setModal({ type: 'addTask', columnId })
  const openDeleteTask = (taskId) => setModal({ type: 'deleteTask', taskId })
  const openDeleteColumn = (columnId) => {
    const count = state.columns[columnId]?.taskIds.length || 0
    setModal({ type: 'deleteColumn', columnId, message: count > 0 ? `Esta columna contiene ${count} tarea(s). ¿Estás seguro de eliminarla junto con todas sus tareas?` : '¿Estás seguro de que deseas eliminar esta columna?' })
  }

  const handleModalConfirm = (value) => {
    if (!modal) return
    if (modal.type === 'addColumn' && value) addColumn(value)
    if (modal.type === 'addTask' && value) addTask(modal.columnId, value)
    if (modal.type === 'deleteTask') deleteTask(modal.taskId)
    if (modal.type === 'deleteColumn') deleteColumn(modal.columnId)
    setModal(null)
  }

  // --- Task drag & drop ---
  const handleTaskDragStart = (e, taskId, columnId) => {
    dragTask.current = { taskId, fromColumnId: columnId }
    e.dataTransfer.effectAllowed = 'move'
    setTimeout(() => { const el = document.querySelector(`[data-task-id="${taskId}"]`); if (el) el.classList.add('dragging') }, 0)
  }

  const handleTaskDragEnd = () => {
    document.querySelectorAll('.task-card.dragging').forEach(el => el.classList.remove('dragging'))
    document.querySelectorAll('.placeholder').forEach(el => el.remove())
    document.querySelectorAll('.tasks-container.drag-over').forEach(el => el.classList.remove('drag-over'))
    dragTask.current = { taskId: null, fromColumnId: null }
  }

  const handleTaskDragOver = (e, columnId) => {
    if (!dragTask.current.taskId) return
    e.preventDefault()
    e.stopPropagation()
    const container = e.currentTarget
    container.classList.add('drag-over')
    const after = getAfterElement(container, e.clientY)
    container.querySelectorAll('.placeholder').forEach(p => p.remove())
    const ph = document.createElement('div')
    ph.className = 'placeholder'
    if (after) container.insertBefore(ph, after)
    else container.appendChild(ph)
  }

  const handleTaskDrop = (e, columnId) => {
    e.preventDefault()
    e.stopPropagation()
    const { taskId, fromColumnId } = dragTask.current
    if (!taskId) return
    const container = e.currentTarget
    container.classList.remove('drag-over')
    container.querySelectorAll('.placeholder').forEach(p => p.remove())
    const after = getAfterElement(container, e.clientY)
    const afterTaskId = after?.dataset?.taskId || null
    moveTask(taskId, fromColumnId, columnId, afterTaskId)
  }

  // --- Column drag & drop ---
  const handleColumnDragStart = (e, columnId) => {
    if (e.target.closest('.task-card')) return
    dragColumn.current = { columnId }
    e.dataTransfer.effectAllowed = 'move'
    setTimeout(() => { const el = document.querySelector(`[data-column-id="${columnId}"]`); if (el) el.classList.add('column-dragging') }, 0)
  }

  const handleColumnDragEnd = (columnId) => {
    document.querySelectorAll('.column-dragging').forEach(el => el.classList.remove('column-dragging'))
    document.querySelectorAll('.column-drag-over').forEach(el => el.classList.remove('column-drag-over'))
    dragColumn.current = { columnId: null }
  }

  const handleColumnDragOver = (e, columnId) => {
    if (!dragColumn.current.columnId) return
    if (dragColumn.current.columnId === columnId) return
    e.preventDefault()
    e.stopPropagation()
    const el = document.querySelector(`[data-column-id="${columnId}"]`)
    if (el) el.classList.add('column-drag-over')
  }

  const handleColumnDrop = (e, columnId) => {
    if (!dragColumn.current.columnId) return
    const fromId = dragColumn.current.columnId
    if (fromId === columnId) return
    e.preventDefault()
    e.stopPropagation()
    const el = document.querySelector(`[data-column-id="${columnId}"]`)
    if (el) el.classList.remove('column-drag-over')
    reorderColumns(fromId, columnId)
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
        <button onClick={openAddColumn} style={{ background: '#667eea', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>+ Añadir Columna</button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, paddingBottom: 20 }}
        className="board-grid">
        {state.columnOrder.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" height="72px" viewBox="0 -960 960 960" width="72px">
              <path d="M280-160v-441q0-33 24-56t57-23h439q33 0 56.5 23.5T880-600v320L680-80H360q-33 0-56.5-23.5T280-160ZM81-710q-6-33 13-59.5t52-32.5l434-77q33-6 59.5 13t32.5 52l10 54h-82l-7-40-433 77 40 226v279q-16-9-27.5-24T158-276L81-710Zm279 110v440h280v-160h160v-280H360Zm220 220Z"/>
            </svg>
            <p className="empty-text">No tienes ninguna tarea activa</p>
          </div>
        ) : (
          state.columnOrder.map(columnId => {
            const column = state.columns[columnId]
            if (!column) return null
            const tasks = column.taskIds.map(id => state.tasks[id]).filter(Boolean)
            return (
              <div key={columnId} data-column-id={columnId}>
                <Column
                  column={column}
                  tasks={tasks}
                  isDarkMode={cfg.darkMode}
                  onAddTask={() => openAddTask(columnId)}
                  onUpdateTask={(taskId, content) => updateTaskContent(taskId, content)}
                  onDeleteTask={(taskId) => openDeleteTask(taskId)}
                  onColorChange={(taskId, color) => updateTaskColor(taskId, color)}
                  onUpdateTitle={title => updateColumnTitle(columnId, title)}
                  onDeleteColumn={() => openDeleteColumn(columnId)}
                  onColumnColorChange={color => updateColumnColor(columnId, color)}
                  onDragStart={e => handleColumnDragStart(e, columnId)}
                  onDragEnd={() => handleColumnDragEnd(columnId)}
                  onDragOver={e => handleColumnDragOver(e, columnId)}
                  onDrop={e => handleColumnDrop(e, columnId)}
                  onTaskDragStart={handleTaskDragStart}
                  onTaskDragEnd={handleTaskDragEnd}
                  onTaskDragOver={e => handleTaskDragOver(e, columnId)}
                  onTaskDrop={e => handleTaskDrop(e, columnId)}
                />
              </div>
            )
          })
        )}
      </div>

      {/* Modals */}
      {modal?.type === 'addColumn' && (
        <Modal title="Nueva Columna" message="Escribe el nombre de la columna:" inputPlaceholder="Ej: Por Hacer, En Progreso..." onConfirm={handleModalConfirm} onCancel={() => setModal(null)} />
      )}
      {modal?.type === 'addTask' && (
        <Modal title="Nueva Tarea" message="Escribe el contenido de la tarea:" inputPlaceholder="Ej: Revisar documentación..." onConfirm={handleModalConfirm} onCancel={() => setModal(null)} />
      )}
      {modal?.type === 'deleteTask' && (
        <Modal title="Eliminar Tarea" message="¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer." showInput={false} confirmText="Eliminar" confirmClass="btn-danger" onConfirm={handleModalConfirm} onCancel={() => setModal(null)} />
      )}
      {modal?.type === 'deleteColumn' && (
        <Modal title="Eliminar Columna" message={modal.message} showInput={false} confirmText="Eliminar" confirmClass="btn-danger" onConfirm={handleModalConfirm} onCancel={() => setModal(null)} />
      )}

      {settingsOpen && (
        <SettingsModal cfg={cfg} onFontSize={setFontSize} onDarkMode={setDarkMode} onSystemColor={setSystemColor} onClose={() => setSettingsOpen(false)} />
      )}

      {/* BG Wave */}
      <div className="bg-wave">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
          <path fill="#cfcbcbda" fillOpacity="1" d="M0,128L20,112C40,96,80,64,120,85.3C160,107,200,181,240,197.3C280,213,320,171,360,181.3C400,192,440,256,480,250.7C520,245,560,171,600,122.7C640,75,680,53,720,64C760,75,800,117,840,128C880,139,920,117,960,144C1000,171,1040,245,1080,229.3C1120,213,1160,107,1200,85.3C1240,64,1280,128,1320,144C1360,160,1400,128,1420,112L1440,96L1440,320L1420,320C1400,320,1360,320,1320,320C1280,320,1240,320,1200,320C1160,320,1120,320,1080,320C1040,320,1000,320,960,320C920,320,880,320,840,320C800,320,760,320,720,320C680,320,640,320,600,320C560,320,520,320,480,320C440,320,400,320,360,320C320,320,280,320,240,320C200,320,160,320,120,320C80,320,40,320,20,320L0,320Z"/>
        </svg>
      </div>
    </div>
  )
}

function getAfterElement(container, y) {
  const els = [...container.querySelectorAll('.task-card:not(.dragging)')]
  return els.reduce((closest, child) => {
    const box = child.getBoundingClientRect()
    const offset = y - box.top - box.height / 2
    if (offset < 0 && offset > closest.offset) return { offset, element: child }
    return closest
  }, { offset: Number.NEGATIVE_INFINITY }).element
}
