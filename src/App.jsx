import { useLayoutEffect, useState, useEffect, useRef } from "react";
import { Navigate, Outlet, Route, Routes, useNavigate, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Info from './pages/Info.jsx'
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
import PbiEntry from "./components/PbiEntry.jsx";

import { login as loginApi, signup as signupApi } from './api/authApi'
import { useAuth } from './auth/AuthContext'
import AnimalHideLayout from "./pages/admin/AnimalHideLayout.jsx";
import AnimalHideList from "./pages/admin/AnimalHideList.jsx";
import NotFound from "./pages/NotFound.jsx";

function SiteLayout({ header }) {
    return (
        <div className="flex flex-col min-h-screen">
            {header}
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

function App() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, login, isLoggedIn, isAuthLoading, hasCompletedPbi } = useAuth();
    const [canAccessChat, setCanAccessChat] = useState(false);

    async function handleLogin(credentials) {
        const userInfo = await loginApi(credentials);
        const completed = await login(userInfo);
        navigate(completed ? '/home' : '/survey');
    }

    const pathname = location.pathname.replace(/\/+$/, '') || '/';
    const prevPathnameRef = useRef(pathname);

    useEffect(() => {
        if (prevPathnameRef.current === '/chat' && pathname !== '/chat') {
            setCanAccessChat(false);
        }
        prevPathnameRef.current = pathname;
    }, [pathname]);
    const isInfoPage = pathname === '/' || pathname === '/info';
    const header = <Header isLoggedIn={isLoggedIn} userName={user?.name || ''} />;
    const infoPage = <Info header={header} footer={<Footer />} />;
    const matchPage = <Match header={header} footer={<Footer />} />;

    useLayoutEffect(() => {
        if (isInfoPage || pathname === '/home' || pathname === '/match') {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    }, [isInfoPage, pathname]);

    return (
        <Routes>
            <Route
                path="/"
                element={isAuthLoading ? null : isLoggedIn ? <Navigate to="/home" replace /> : infoPage}
            />
            <Route path="/info" element={infoPage} />
            <Route
                path="/match"
                element={isAuthLoading ? null : isLoggedIn ? matchPage : <Navigate to="/login" replace />}
            />
            <Route path="/login" element={<Login onLogin={handleLogin} onSignup={() => navigate('/signup')} />} />
            <Route path="/signup" element={<Signup onSignup={signupApi} />} />
            <Route path="/resetpassword" element={<ResetPassword />} />
            <Route path="/reset-password" element={<Navigate to="/resetpassword" replace />} />
            <Route
                path="/chat"
                element={
                    isAuthLoading ? null : !isLoggedIn ? (
                        <Navigate to="/login" replace />
                    ) : canAccessChat ? (
                        <Chat />
                    ) : (
                        <Navigate to={hasCompletedPbi ? "/match" : "/survey"} replace />
                    )
                }
            />
            <Route
                path="/survey"
                element={
                    isAuthLoading ? null : !isLoggedIn ? (
                        <Navigate to="/login" replace />
                    ) : hasCompletedPbi ? (
                        <Navigate to="/match" replace />
                    ) : (
                        <Survey onAllowChatAccess={() => setCanAccessChat(true)} />
                    )
                }
            />
            <Route element={<SiteLayout header={header} />}>
                <Route path="/home" element={<Home />} />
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
                <Route path="/admin/animalHide" element={<AnimalHideLayout />}>
                    <Route index element={<AnimalHideList />} />
                </Route>
            </Route>

            <Route path="*" element={<NotFound header={header} />} />
        </Routes>
    );
}

export default App;
