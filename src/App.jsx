import { useLayoutEffect, useState, useEffect, useRef } from "react";
import Home from './pages/Home.jsx'
import Info from './pages/Info.jsx'
import { Navigate ,Route, Routes, useNavigate, useLocation} from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Post from './pages/Post.jsx'
import PostReportsLayout from './pages/admin/PostReportsLayout.jsx'
import PostReportList from './pages/admin/PostReportList.jsx'
import PostReportDetail from './pages/admin/PostReportDetail.jsx'
import Profile from './pages/Profile.jsx'
import AdoptList from './pages/AdoptList.jsx'
import AdoptDetail from './pages/AdoptDetail.jsx'
import Match from "./pages/Match.jsx";
import ShelterList from './pages/ShelterList.jsx'
import Header from './components/Header/Header.jsx'
import Footer from './components/Footer/Footer.jsx'
import Chat from './pages/Chat.jsx'
import Survey from "./pages/Survey.jsx";

import { login as loginApi, signup as signupApi } from './api/authApi'
import { useAuth } from './auth/AuthContext'
import AnimalHideLayout from "./pages/admin/AnimalHideLayout.jsx";
import AnimalHideList from "./pages/admin/AnimalHideList.jsx";

function App() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, login, isLoggedIn } = useAuth();
    const [canAccessChat, setCanAccessChat] = useState(false);

    async function handleLogin(credentials) {
        const userInfo = await loginApi(credentials);
        login(userInfo);
        navigate('/survey');
    }

    const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/resetpassword' || location.pathname === '/reset-password' || location.pathname === '/chat' || location.pathname === '/survey' ;

    const pathname = location.pathname.replace(/\/+$/, '') || '/';
    const prevPathnameRef = useRef(pathname);

    useEffect(() => {
        if (prevPathnameRef.current === '/chat' && pathname !== '/chat') {
            setCanAccessChat(false);
        }
        prevPathnameRef.current = pathname;
    }, [pathname]);
    const isInfoPage = pathname === '/' || pathname === '/info';
    const showSiteChrome = !isAuthPage && !isInfoPage;
    const header = <Header isLoggedIn={isLoggedIn} userName={user?.name || ''} />;
    const infoPage = <Info header={header} footer={<Footer />} />;

    useLayoutEffect(() => {
        if (isInfoPage || pathname === '/home') {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    }, [isInfoPage, pathname]);

    return (
        <div className="flex flex-col min-h-screen">
            {showSiteChrome && header}

            <main className="flex-1">
                <Routes>
                    <Route path="/" element={infoPage} />
                    <Route path="/info" element={infoPage} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/login" element={<Login onLogin={handleLogin} onSignup={() => navigate('/signup')} />} />
                    <Route path="/signup" element={<Signup onSignup={signupApi} />} />
                    <Route path="/resetpassword" element={<ResetPassword />} />
                    <Route path="/reset-password" element={<Navigate to="/resetpassword" replace />} />
                    <Route path="/post" element={<Post />} />
                    <Route path="/post/:id" element={<Post />} />
                    <Route path="/admin/post-reports" element={<PostReportsLayout />}>
                        <Route index element={<PostReportList />} />
                        <Route path=":reportId" element={<PostReportDetail />} />
                    </Route>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/adopt" element={<AdoptList />} />
                    <Route path="/adopt/:id" element={<AdoptDetail />} />
                    <Route path="/shelter/:id?" element={<ShelterList />} />
                    <Route
                        path="/chat"
                        element={canAccessChat ? <Chat /> : <Navigate to="/survey" replace />}
                    />
                    <Route
                        path="/survey"
                        element={<Survey onAllowChatAccess={() => setCanAccessChat(true)} />}
                    />
                    <Route path="/match" element={<Match />} />
                    <Route path="/admin/animalHide" element={<AnimalHideLayout />}>
                        <Route index element={<AnimalHideList />} />
                    </Route>
                </Routes>
            </main>

            {showSiteChrome && <Footer />}
        </div>
    )
}

export default App;
