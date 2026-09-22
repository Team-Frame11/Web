import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Header from './components/Header/Header.jsx'
import Footer from './components/Footer/Footer.jsx'

function App() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />

            <main className="flex-1">
                <Routes>
                    <Route path="/" element={null} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                </Routes>
            </main>

            <Footer />
        </div>
    )
}

export default App