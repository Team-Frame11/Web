import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logoImg from "../../assets/logo_width.png";

const NAV_ITEMS = [
    { label: "홈", path: "/" },
    { label: "입양", path: "/adopt" },
    { label: "보호소", path: "/shelter" },
    { label: "실종/발견", path: "/lost-found" },
];

const Header = ({ isLoggedIn = false, userName = "" }) => {
    const location = useLocation();
    const navRef = useRef(null);
    const itemRefs = useRef([]);
    const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0, opacity: 0 });

    const activeIndex = NAV_ITEMS.findIndex(item =>
        item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path)
    );

    const updateUnderline = useCallback(() => {
        const navEl = navRef.current;
        if (!navEl) return;

        if (activeIndex === -1) {
            setUnderlineStyle(prev => ({ ...prev, opacity: 0 }));
            return;
        }

        const activeEl = itemRefs.current[activeIndex];
        if (!activeEl) return;

        const navRect = navEl.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();

        setUnderlineStyle({
            left: activeRect.left - navRect.left,
            width: activeRect.width,
            opacity: 1,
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
        <header className="w-full bg-white">
            <div className="w-full h-[64px] px-10 box-border flex items-center justify-between">
                <NavLink to="/" className="flex items-center no-underline">
                    <img src={logoImg} alt="잇다" className="h-[52px] object-contain" />
                </NavLink>

                <div className="flex items-center h-full gap-10">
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
                                end={item.path === "/"}
                            >
                                {item.label}
                            </NavLink>
                        ))}
                        <span
                            className="absolute bottom-3 left-0 h-1 rounded-full bg-[#ff8d1b] transition-all duration-300 ease-in-out"
                            style={{
                                transform: `translateX(${underlineStyle.left}px)`,
                                width: underlineStyle.width,
                                opacity: underlineStyle.opacity,
                            }}
                        />
                    </nav>

                    <div className="flex items-center gap-2.5">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-2.5">
                                <span className="text-sm font-semibold text-[#1a1a1a]">{userName}님</span>
                                <span className="w-8 h-8 rounded-full bg-[#f2f2f2] flex items-center justify-center">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#737373" strokeWidth="2">
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                                    </svg>
                                </span>
                            </div>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    style={{ color: "#ffffff" }}
                                    className="h-[38px] px-12 flex items-center bg-[#ff8d1b] !text-white text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#f07f0d]"
                                >
                                    로그인
                                </NavLink>
                                <NavLink
                                    to="/signup"
                                    className="h-[38px] px-12 flex items-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#e4e4e4]"
                                >
                                    회원가입
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;