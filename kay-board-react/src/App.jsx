import { BrowserRouter, Routes, Route } from 'react-router-dom'
import KanbanPage from './pages/KanbanPage'
import WeeklyPage from './pages/WeeklyPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<KanbanPage />} />
        <Route path="/weekly" element={<WeeklyPage />} />
      </Routes>
    </BrowserRouter>
  )
}
