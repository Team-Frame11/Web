import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useCallback,
} from "react";
import { NavLink, useLocation } from "react-router-dom";
import logoImg from "../../assets/logo_width.png";
import profileImg from "../../assets/profile.png";

const NAV_ITEMS = [
    { label: "홈", path: "/" },
    { label: "입양", path: "/adopt" },
    { label: "보호소", path: "/shelter" },
    { label: "실종/발견", path: "/lost-found" },
];

const ProfileImage = ({ size = "w-10 h-10" }) => (
    <div
        className={`${size} shrink-0 rounded-full border border-[#dcdcdc] bg-[#f9f9f9] overflow-hidden`}
    >
        <img
            src={profileImg}
            alt="프로필 이미지"
            className="w-full h-full object-cover"
        />
    </div>
);

const Header = ({ isLoggedIn = false, userName = "" }) => {
    const location = useLocation();
    const navRef = useRef(null);
    const itemRefs = useRef([]);

    const [underlineStyle, setUnderlineStyle] = useState({
        left: 0,
        width: 0,
        opacity: 0,
    });

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const activeIndex = NAV_ITEMS.findIndex((item) =>
        item.path === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.path)
    );

    const updateUnderline = useCallback(() => {
        const navEl = navRef.current;
        if (!navEl) return;

        if (activeIndex === -1) {
            setUnderlineStyle((prev) => ({ ...prev, opacity: 0 }));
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
        const navEl = navRef.current;

        const resizeObserver = new ResizeObserver(() => {
            updateUnderline();
        });

        if (navEl) {
            resizeObserver.observe(navEl);
        }

        if (document.fonts) {
            document.fonts.ready.then(updateUnderline);
        }

        return () => {
            resizeObserver.disconnect();
        };
    }, [updateUnderline]);

    // 페이지 이동 시 모바일 메뉴 닫기
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    return (
        <header className="w-full bg-white border-b border-[#f0f0f0] sticky top-0 z-50">
            <div className="w-full h-[64px] px-6 md:px-10 box-border flex items-center justify-between">
                <NavLink to="/" className="flex items-center no-underline">
                    <img
                        src={logoImg}
                        alt="잇다"
                        className="h-[42px] md:h-[52px] object-contain"
                    />
                </NavLink>

                <div className="hidden md:flex items-center h-full gap-10">
                    <nav
                        className="relative flex items-center h-full gap-10"
                        ref={navRef}
                    >
                        {NAV_ITEMS.map((item, index) => {
                            const isActiveItem = activeIndex === index;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    ref={(el) => {
                                        itemRefs.current[index] = el;
                                    }}
                                    className={
                                        `flex items-center h-full text-[15px] no-underline transition-colors duration-200 ${
                                            isActiveItem
                                                ? "text-[#1a1a1a] font-bold"
                                                : "text-[#8b8b8b] font-medium hover:text-[#4d4d4d]"
                                        }`
                                    }
                                    end={item.path === "/"}
                                >
                                    {item.label}
                                </NavLink>
                            );
                        })}

                        {/* 슬라이딩 밑줄 */}
                        <span
                            className="absolute bottom-3 left-0 h-1 rounded-full bg-[#ff8d1b] transition-all duration-300 ease-in-out pointer-events-none"
                            style={{
                                transform: `translateX(${underlineStyle.left}px)`,
                                width: `${underlineStyle.width}px`,
                                opacity: underlineStyle.opacity,
                            }}
                        />
                    </nav>

                    <div className="flex items-center gap-3">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-3">
                <span className="text-[15px] font-semibold text-[#1a1a1a]">
                  {userName}님
                </span>
                                <ProfileImage />
                            </div>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    className="h-[38px] px-7 min-w-[76px] flex items-center justify-center bg-[#ff8d1b] text-white text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#f07f0d]"
                                >
                                    로그인
                                </NavLink>
                                <NavLink
                                    to="/signup"
                                    className="h-[38px] px-7 min-w-[88px] flex items-center justify-center bg-[#f2f2f2] text-[#4d4d4d] text-sm font-semibold rounded-lg no-underline transition-colors duration-200 hover:bg-[#e4e4e4]"
                                >
                                    회원가입
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    className="md:hidden flex items-center justify-center p-2 text-[#1a1a1a] focus:outline-none"
                    aria-label={mobileMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
                    aria-expanded={mobileMenuOpen}
                >
                    {mobileMenuOpen ? (
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    ) : (
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    )}
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden absolute top-[64px] left-0 w-full bg-white border-b border-[#f0f0f0] shadow-lg px-6 py-6 flex flex-col gap-5">
                    {isLoggedIn && (
                        <div className="flex items-center gap-3 pb-4 border-b border-[#f0f0f0]">
                            <ProfileImage />
                            <span className="text-[16px] font-semibold text-[#1a1a1a]">
                {userName}님
              </span>
                        </div>
                    )}

                    <nav className="flex flex-col gap-4">
                        {NAV_ITEMS.map((item, index) => {
                            const isActiveItem = activeIndex === index;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={`text-[16px] no-underline py-1 transition-colors ${
                                        isActiveItem
                                            ? "text-[#ff8d1b] font-bold"
                                            : "text-[#4d4d4d] font-medium hover:text-[#1a1a1a]"
                                    }`}
                                    end={item.path === "/"}
                                >
                                    {item.label}
                                </NavLink>
                            );
                        })}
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