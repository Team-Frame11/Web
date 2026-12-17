import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import PbiLoginDialog from "../PbiLoginDialog";
import logoImg from "../../assets/logo_width.png";
import profileImg from "../../assets/profile.png";
import menuIcon from "../../assets/ui/icon_menu.png";
import closeIcon from "../../assets/ui/icon_close.png";
import { useAuth } from "../../auth/AuthContext.jsx";
import { ProfileDropdown, MobileProfileItems } from "./ProfileMenu.jsx";

const NAV_ITEMS = [
    { label: "홈", path: "/home" },
    { label: "입양", path: "/adopt" },
    { label: "보호소", path: "/shelter" },
    { label: "실종/발견", path: "/post" },
    { label: "PBI 검사하기", path: "/survey" },
];

const Header = () => {
    const location = useLocation();
    const { user, isLoggedIn, isAuthLoading, hasCompletedPbi, logout } = useAuth();
    const pbiTargetPath = hasCompletedPbi ? "/match" : "/survey";

    const userName = user?.name ?? user?.nickname ?? "";
    const profileSrc = user?.profileImage ?? user?.profileImageUrl ?? profileImg;

    const loginDialogRef = useRef(null);
    const navRef = useRef(null);
    const itemRefs = useRef([]);
    const underlineRef = useRef(null);

    const [menuLocation, setMenuLocation] = useState(null);
    const mobileMenuOpen = menuLocation === location.pathname;

    const activeIndex = NAV_ITEMS.findIndex(item => {
        if (item.path === "/home") return location.pathname === "/home";
        if (item.path === "/survey") {
            return location.pathname.startsWith("/survey") || location.pathname.startsWith("/match");
        }
        return location.pathname.startsWith(item.path);
    });

    const updateUnderline = useCallback(() => {
        const navEl = navRef.current;
        const underline = underlineRef.current;

        if (!navEl || !underline) return;

        const activeEl = itemRefs.current[activeIndex];

        if (activeIndex === -1 || !activeEl) {
            underline.style.opacity = "0";
            return;
        }

        const navRect = navEl.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();

        Object.assign(underline.style, {
            transform: `translateX(${activeRect.left - navRect.left}px)`,
            width: `${activeRect.width}px`,
            opacity: "1",
        });
    }, [activeIndex]);

    useLayoutEffect(() => {
        updateUnderline();
    }, [updateUnderline]);

    useEffect(() => {
        window.addEventListener("resize", updateUnderline);

        if (document.fonts) {
            document.fonts.ready.then(updateUnderline);
        }

        return () => {
            window.removeEventListener("resize", updateUnderline);
        };
    }, [updateUnderline]);

    const handleNavClick = (event, item) => {
        if (item.path === "/survey" && !isLoggedIn) {
            event.preventDefault();
            if (!isAuthLoading) loginDialogRef.current?.showModal();
        }
    };

    return (
        <header className="w-full bg-white border-b border-[#f0f0f0] sticky top-0 z-50">
            <div className="w-full h-16 px-6 md:px-10 box-border flex items-center justify-between">
                <NavLink to="/home" className="flex items-center no-underline">
                    <img
                        src={logoImg}
                        alt="잇다"
                        className="h-10.5 md:h-13 object-contain"
                    />
                </NavLink>

                <div className="hidden md:flex items-center h-full gap-10">
                    <nav
                        className="relative flex items-center h-full gap-10"
                        ref={navRef}
                    >
                        {NAV_ITEMS.map((item, index) =>
                            item.path === "/survey" && !isLoggedIn ? (
                                <button
                                    key={item.path}
                                    type="button"
                                    onClick={(event) => handleNavClick(event, item)}
                                    ref={el => {
                                        itemRefs.current[index] = el;
                                    }}
                                    className="flex items-center h-full text-[15px] font-medium text-[#8b8b8b] cursor-pointer hover:text-[#4d4d4d] bg-transparent border-0 p-0 transition-colors duration-200"
                                >
                                    {item.label}
                                </button>
                            ) : (
                                <NavLink
                                    key={item.path}
                                    to={item.path === "/survey" ? pbiTargetPath : item.path}
                                    state={item.path === "/survey" && !hasCompletedPbi ? { initialStep: "guide" } : undefined}
                                    onClick={(event) => handleNavClick(event, item)}
                                    ref={el => {
                                        itemRefs.current[index] = el;
                                    }}
                                    className={({ isActive }) =>
                                        `flex items-center h-full text-[15px] font-medium no-underline transition-colors duration-200 ${
                                            isActive || activeIndex === index
                                                ? "text-[#1a1a1a] font-bold"
                                                : "text-[#8b8b8b] hover:text-[#4d4d4d]"
                                        }`
                                    }
                                    end={item.path === "/home"}
                                >
                                    {item.label}
                                </NavLink>
                            )
                        )}

                        <span
                            ref={underlineRef}
                            className="absolute bottom-3 left-0 h-1 w-0 rounded-full bg-[#ff8d1b] opacity-0 transition-all duration-300 ease-in-out"
                        />
                    </nav>

                    <div className="flex items-center gap-3">
                        {isAuthLoading ? (
                            <div className="h-9.5 w-48" aria-hidden="true" />
                        ) : isLoggedIn ? (
                            <div className="flex items-center gap-3">
                                <span className="text-[15px] font-semibold text-[#1a1a1a]">
                                    {userName}
                                </span>

                                <ProfileDropdown
                                    isAdmin={user?.role === "ADMIN"}
                                    src={profileSrc}
                                    onLogout={logout}
                                />
                            </div>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    className="h-9.5 px-7 min-w-19 justify-center flex items-center bg-[#ff8d1b] text-white text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#f07f0d]"
                                >
                                    로그인
                                </NavLink>

                                <NavLink
                                    to="/signup"
                                    className="h-9.5 px-7 min-w-22 justify-center flex items-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#e4e4e4]"
                                >
                                    회원가입
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        setMenuLocation(
                            mobileMenuOpen ? null : location.pathname
                        )
                    }
                    aria-expanded={mobileMenuOpen}
                    className="md:hidden flex items-center justify-center p-2 text-[#1a1a1a] focus:outline-none"
                    aria-label="메뉴 열기/닫기"
                >
                    <img
                        src={mobileMenuOpen ? closeIcon : menuIcon}
                        alt=""
                        className="w-6 h-6 object-contain"
                    />
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden absolute top-16 left-0 w-full bg-white border-b border-[#f0f0f0] shadow-lg px-6 py-6 flex flex-col gap-5 transition-all">
                    {isLoggedIn && (
                        <NavLink
                            to="/profile"
                            aria-label="프로필 변경"
                            className="flex items-center gap-3 border-b border-[#f0f0f0] pb-4 no-underline"
                        >
                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#dcdcdc] bg-[#f9f9f9]">
                                <img
                                    src={profileSrc}
                                    alt="프로필"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <span className="text-[16px] font-semibold text-[#1a1a1a]">
                                {userName || "사용자"}님
                            </span>
                        </NavLink>
                    )}

                    <nav className="flex flex-col gap-4">
                        {NAV_ITEMS.map((item, index) =>
                            item.path === "/survey" && !isLoggedIn ? (
                                <button
                                    key={item.path}
                                    type="button"
                                    onClick={(event) => handleNavClick(event, item)}
                                    className="text-[16px] font-medium py-1 text-left text-[#8b8b8b] cursor-pointer hover:text-[#4d4d4d] bg-transparent border-0 transition-colors"
                                >
                                    {item.label}
                                </button>
                            ) : (
                                <NavLink
                                    key={item.path}
                                    to={item.path === "/survey" ? pbiTargetPath : item.path}
                                    state={item.path === "/survey" && !hasCompletedPbi ? { initialStep: "guide" } : undefined}
                                    onClick={(event) => handleNavClick(event, item)}
                                    className={({ isActive }) =>
                                        `text-[16px] font-medium no-underline py-1 transition-colors ${
                                            isActive || activeIndex === index
                                                ? "text-[#ff8d1b] font-bold"
                                                : "text-[#4d4d4d] hover:text-[#1a1a1a]"
                                        }`
                                    }
                                    end={item.path === "/home"}
                                >
                                    {item.label}
                                </NavLink>
                            )
                        )}
                    </nav>

                    {isAuthLoading ? null : isLoggedIn ? (
                        <MobileProfileItems
                            isAdmin={user?.role === "ADMIN"}
                            onClose={() => setMenuLocation(null)}
                            onLogout={logout}
                        />
                    ) : (
                        <div className="flex flex-col gap-2.5 pt-2 border-t border-[#f0f0f0]">
                            <NavLink
                                to="/login"
                                className="w-full h-10.5 flex items-center justify-center bg-[#ff8d1b] text-white text-sm font-semibold rounded-lg no-underline"
                            >
                                로그인
                            </NavLink>

                            <NavLink
                                to="/signup"
                                className="w-full h-10.5 flex items-center justify-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline"
                            >
                                회원가입
                            </NavLink>
                        </div>
                    )}
                </div>
            )}
            <PbiLoginDialog dialogRef={loginDialogRef} />
        </header>
    );
};

export default Header;