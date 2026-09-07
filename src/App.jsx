import { Route, Routes } from 'react-router-dom'

function App() {
  return (
        <Routes>
          <Route path="/" element={<h1 className="text-4xl font-bold">React + Tailwind CSS</h1>} />
          <Route path="/about" element={<h1>소개 페이지</h1>} />
        </Routes>
  )
}
export default App
