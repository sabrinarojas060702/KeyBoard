import { useState, useEffect } from 'react'

const STORAGE_KEY = 'weeklyState'
export const DAYS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo']
export const DAY_LABELS = { lunes:'Lunes', martes:'Martes', miercoles:'Miércoles', jueves:'Jueves', viernes:'Viernes', sabado:'Sábado', domingo:'Domingo' }

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      const days = {}
      DAYS.forEach(d => { days[d] = parsed.days?.[d] || { taskIds: [] } })
      return { tasks: parsed.tasks || {}, days }
    }
  } catch (e) {}
  const days = {}
  DAYS.forEach(d => { days[d] = { taskIds: [] } })
  return { tasks: {}, days }
}

export function useWeeklyStore() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const addTask = (day, content) => {
    const taskId = generateId()
    setState(s => ({
      ...s,
      tasks: { ...s.tasks, [taskId]: { id: taskId, content, color: 'default' } },
      days: { ...s.days, [day]: { ...s.days[day], taskIds: [...s.days[day].taskIds, taskId] } }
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
      const days = {}
      for (const [d, data] of Object.entries(s.days)) {
        days[d] = { ...data, taskIds: data.taskIds.filter(id => id !== taskId) }
      }
      return { ...s, tasks, days }
    })
  }

  const moveTask = (taskId, fromDay, toDay, afterTaskId) => {
    setState(s => {
      const days = { ...s.days }
      const fromIds = days[fromDay].taskIds.filter(id => id !== taskId)
      const toIds = [...days[toDay].taskIds.filter(id => id !== taskId)]
      if (afterTaskId) {
        const idx = toIds.indexOf(afterTaskId)
        toIds.splice(idx, 0, taskId)
      } else {
        toIds.push(taskId)
      }
      days[fromDay] = { ...days[fromDay], taskIds: fromIds }
      days[toDay] = { ...days[toDay], taskIds: toIds }
      return { ...s, days }
    })
  }

  return { state, addTask, updateTaskContent, updateTaskColor, deleteTask, moveTask }
}
