import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logoImg from "../../assets/logo_width.png";

const NAV_ITEMS = [
    { label: "홈", path: "/home" },
    { label: "입양", path: "/adopt" },
    { label: "보호소", path: "/shelter" },
    { label: "실종/발견", path: "/post" },
];


const Header = ({ isLoggedIn = false, userName = "" }) => {
    const location = useLocation();
    const navRef = useRef(null);
    const itemRefs = useRef([]);
    const underlineRef = useRef(null);
    const [menuLocation, setMenuLocation] = useState(null);
    const mobileMenuOpen = menuLocation === location;

    const activeIndex = NAV_ITEMS.findIndex(item =>
        item.path === "/home" ? location.pathname === "/home" : location.pathname.startsWith(item.path)
    );

    const updateUnderline = useCallback(() => {
        const navEl = navRef.current;
        const underline = underlineRef.current;
        if (!navEl || !underline) return;

        if (activeIndex === -1) {
            underline.style.opacity = "0";
            return;
        }

        const activeEl = itemRefs.current[activeIndex];
        if (!activeEl) return;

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

        return () => window.removeEventListener("resize", updateUnderline);
    }, [updateUnderline]);

    return (
        <header className="w-full bg-white border-b border-[#f0f0f0] sticky top-0 z-50">
            <div className="w-full h-[64px] px-6 md:px-10 box-border flex items-center justify-between">
                <NavLink to="/home" className="flex items-center no-underline">
                    <img src={logoImg} alt="잇다" className="h-[42px] md:h-[52px] object-contain" />
                </NavLink>

                <div className="hidden md:flex items-center h-full gap-10">
                    <nav className="relative flex items-center h-full gap-10" ref={navRef}>
                        {NAV_ITEMS.map((item, index) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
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
                        ))}
                        <span
                            ref={underlineRef}
                            className="absolute bottom-3 left-0 h-1 w-0 rounded-full bg-[#ff8d1b] opacity-0 transition-all duration-300 ease-in-out"
                        />
                    </nav>

                    <div className="flex items-center gap-3">
                        {isLoggedIn ? (
                            <NavLink to="/profile" aria-label="프로필 변경" className="flex items-center gap-3 no-underline">
                                <span className="text-[15px] font-semibold text-[#1a1a1a]">{userName || "사용자"}님</span>
                                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#dcdcdc] bg-[#f9f9f9]">
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a3a3a3" strokeWidth="2">
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                                    </svg>
                                </div>
                            </NavLink>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    className="h-[38px] px-7 min-w-[76px] justify-center flex items-center bg-[#ff8d1b] text-white text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#f07f0d]"
                                >
                                    로그인
                                </NavLink>
                                <NavLink
                                    to="/signup"
                                    className="h-[38px] px-7 min-w-[88px] justify-center flex items-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#e4e4e4]"
                                >
                                    회원가입
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setMenuLocation(mobileMenuOpen ? null : location)}
                    aria-expanded={mobileMenuOpen}
                    className="md:hidden flex items-center justify-center p-2 text-[#1a1a1a] focus:outline-none"
                    aria-label="메뉴 열기/닫기"
                >
                    {mobileMenuOpen ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    )}
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden absolute top-[64px] left-0 w-full bg-white border-b border-[#f0f0f0] shadow-lg px-6 py-6 flex flex-col gap-5 transition-all">
                    {isLoggedIn && (
                        <NavLink to="/profile" aria-label="프로필 변경" className="flex items-center gap-3 border-b border-[#f0f0f0] pb-4 no-underline">
                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#dcdcdc] bg-[#f9f9f9]">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a3a3a3" strokeWidth="2">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                                </svg>
                            </div>
                            <span className="text-[16px] font-semibold text-[#1a1a1a]">{userName || "사용자"}님</span>
                        </NavLink>
                    )}

                    <nav className="flex flex-col gap-4">
                        {NAV_ITEMS.map((item, index) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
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
                        ))}
                    </nav>

                    {!isLoggedIn && (
                        <div className="flex flex-col gap-2.5 pt-2 border-t border-[#f0f0f0]">
                            <NavLink
                                to="/login"
                                className="w-full h-[42px] flex items-center justify-center bg-[#ff8d1b] text-white text-sm font-semibold rounded-lg no-underline"
                            >
                                로그인
                            </NavLink>
                            <NavLink
                                to="/signup"
                                className="w-full h-[42px] flex items-center justify-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline"
                            >
                                회원가입
                            </NavLink>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
};

export default Header;
