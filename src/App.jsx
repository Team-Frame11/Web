import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Button from './component/Button/Button.jsx'
import Survey from "./pages/Survey/Survey.jsx";


function App() {
  return (
        <Routes>
            <Route path="/" element={<h1 className="text-4xl font-bold">React + Tailwind CSS</h1>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<div><Button text={"이전으로"}/></div>} />
            <Route path="/survey" element={<Survey/>}/>
        </Routes>
  )
}
export default App
