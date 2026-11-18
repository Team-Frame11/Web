import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export default function AnimalHideLayout() {
    const { user, isAuthLoading } = useAuth();

    return (
        <section className="mx-auto w-full max-w-5xl px-5 py-10">
            <h1 className="mb-6 text-2xl font-bold text-gray-900">유기동물 비식별화 처리 관리</h1>
            {isAuthLoading ? (
                <p role="status">로그인 정보를 확인하고 있습니다.</p>
            ) : !user ? (
                <p>로그인이 필요합니다. <Link className="font-medium underline" to="/login">로그인</Link></p>
            ) : user.role !== "ADMIN" ? (
                <p role="alert">관리자 페이지에 접근할 권한이 없습니다.</p>
            ) : (
                <Outlet />
            )}
        </section>
    );
}