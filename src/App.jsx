import { Route, Routes, useLocation } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ShelterList from './pages/ShelterList.jsx'
import AdoptList from './pages/AdoptList.jsx'
import AdoptDetail from './pages/AdoptDetail.jsx'
import Header from './components/Header/Header.jsx'
import Footer from './components/Footer/Footer.jsx'

function App() {
    const location = useLocation();

    // 로그인이나 회원가입 페이지일 때는 true가 됩니다.
    const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

    return (
        <div className="flex flex-col min-h-screen">
            {!isAuthPage && <Header />}

            <main className="flex-1">
                <Routes>
                    <Route path="/" element={null} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/shelter/:id?" element={<ShelterList />} />
                    <Route path="/adopt" element={<AdoptList />} />
                    <Route path="/adopt/:id" element={<AdoptDetail />} />
                </Routes>
            </main>

            {!isAuthPage && <Footer />}
        </div>
    )
}

export default App