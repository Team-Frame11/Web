import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'


function App() {
  return (
        <Routes>
          <Route path="/" element={<h1 className="text-4xl font-bold">React + Tailwind CSS</h1>} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
  )
}
export default App
