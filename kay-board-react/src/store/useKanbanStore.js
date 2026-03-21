import { useState, useEffect } from 'react'

const STORAGE_KEY = 'kanbanState'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function createDefaultBoard() {
  const col1Id = generateId(), col2Id = generateId(), col3Id = generateId()
  const task1Id = generateId(), task2Id = generateId()
  return {
    tasks: {
      [task1Id]: { id: task1Id, content: 'Bienvenido a tu Kanban Board' },
      [task2Id]: { id: task2Id, content: 'Arrastra las tarjetas entre columnas' }
    },
    columns: {
      [col1Id]: { id: col1Id, title: 'Por Hacer', taskIds: [task1Id] },
      [col2Id]: { id: col2Id, title: 'En Progreso', taskIds: [task2Id] },
      [col3Id]: { id: col3Id, title: 'Completado', taskIds: [] }
    },
    columnOrder: [col1Id, col2Id, col3Id]
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        tasks: parsed.tasks || {},
        columns: parsed.columns || {},
        columnOrder: parsed.columnOrder || Object.keys(parsed.columns || {})
      }
    }
  } catch (e) {}
  return createDefaultBoard()
}

export function useKanbanStore() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const addTask = (columnId, content) => {
    const taskId = generateId()
    setState(s => ({
      ...s,
      tasks: { ...s.tasks, [taskId]: { id: taskId, content } },
      columns: {
        ...s.columns,
        [columnId]: { ...s.columns[columnId], taskIds: [...s.columns[columnId].taskIds, taskId] }
      }
    }))
  }

  const updateTaskContent = (taskId, content) => {
    setState(s => ({ ...s, tasks: { ...s.tasks, [taskId]: { ...s.tasks[taskId], content } } }))
  }

  const updateTaskColor = (taskId, color) => {
    setState(s => ({ ...s, tasks: { ...s.tasks, [taskId]: { ...s.tasks[taskId], color } } }))
  }

  const deleteTask = (taskId) => {
    setState(s => {
      const tasks = { ...s.tasks }
      delete tasks[taskId]
      const columns = {}
      for (const [id, col] of Object.entries(s.columns)) {
        columns[id] = { ...col, taskIds: col.taskIds.filter(id => id !== taskId) }
      }
      return { ...s, tasks, columns }
    })
  }

  const addColumn = (title) => {
    const columnId = generateId()
    setState(s => ({
      ...s,
      columns: { ...s.columns, [columnId]: { id: columnId, title, taskIds: [] } },
      columnOrder: [...s.columnOrder, columnId]
    }))
  }

  const updateColumnTitle = (columnId, title) => {
    setState(s => ({ ...s, columns: { ...s.columns, [columnId]: { ...s.columns[columnId], title } } }))
  }

  const updateColumnColor = (columnId, color) => {
    setState(s => ({ ...s, columns: { ...s.columns, [columnId]: { ...s.columns[columnId], color } } }))
  }

  const deleteColumn = (columnId) => {
    setState(s => {
      const tasks = { ...s.tasks }
      s.columns[columnId].taskIds.forEach(id => delete tasks[id])
      const columns = { ...s.columns }
      delete columns[columnId]
      return { ...s, tasks, columns, columnOrder: s.columnOrder.filter(id => id !== columnId) }
    })
  }

  const moveTask = (taskId, fromColumnId, toColumnId, afterTaskId) => {
    setState(s => {
      const columns = { ...s.columns }
      const fromIds = columns[fromColumnId].taskIds.filter(id => id !== taskId)
      const toIds = [...columns[toColumnId].taskIds.filter(id => id !== taskId)]
      if (afterTaskId) {
        const idx = toIds.indexOf(afterTaskId)
        toIds.splice(idx, 0, taskId)
      } else {
        toIds.push(taskId)
      }
      columns[fromColumnId] = { ...columns[fromColumnId], taskIds: fromIds }
      columns[toColumnId] = { ...columns[toColumnId], taskIds: toIds }
      return { ...s, columns }
    })
  }

  const reorderColumns = (fromId, toId) => {
    setState(s => {
      const order = [...s.columnOrder]
      const fromIdx = order.indexOf(fromId)
      const toIdx = order.indexOf(toId)
      order.splice(fromIdx, 1)
      order.splice(toIdx, 0, fromId)
      return { ...s, columnOrder: order }
    })
  }

  return { state, addTask, updateTaskContent, updateTaskColor, deleteTask, addColumn, updateColumnTitle, updateColumnColor, deleteColumn, moveTask, reorderColumns }
}
