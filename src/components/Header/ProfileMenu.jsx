import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const svgProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
};

const UserIcon = ({ className }) => (
    <svg {...svgProps} className={className}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="10" r="3" />
        <path d="M6.2 18.5c1.2-2.2 3.4-3.5 5.8-3.5s4.6 1.3 5.8 3.5" />
    </svg>
);

const GearIcon = ({ className }) => (
    <svg {...svgProps} className={className}>
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const LogoutIcon = ({ className }) => (
    <svg {...svgProps} className={className}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
);

const ITEMS = [
    { key: "profile", label: "프로필", Icon: UserIcon, path: "/profile" },
    { key: "settings", label: "설정", Icon: GearIcon, path: "/settings" },
    { key: "logout", label: "로그아웃", Icon: LogoutIcon },
];

const useSelectItem = (onLogout) => {
    const navigate = useNavigate();
    return (item, done) => {
        done?.();
        if (item.key === "logout") onLogout?.();
        else navigate(item.path);
    };
};

export const ProfileDropdown = ({ src, onLogout }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const select = useSelectItem(onLogout);

    useEffect(() => {
        if (!open) return;
        const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="프로필 메뉴"
                onClick={() => setOpen((o) => !o)}
                className="block h-10 w-10 cursor-pointer overflow-hidden rounded-full"
            >
                <img src={src} alt="프로필" className="h-full w-full object-cover" />
            </button>

            {open && (
                <ul
                    role="menu"
                    className="absolute top-full right-0 z-50 mt-3 w-56 divide-y divide-gray-300 rounded-2xl border border-gray-200 bg-white px-3 py-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
                >
                    {ITEMS.map((item) => (
                        <li key={item.key} className="py-2">
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => select(item, () => setOpen(false))}
                                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm hover:bg-neutral-100"
                            >
                                <item.Icon className="h-5 w-5" />
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export const MobileProfileItems = ({ onClose, onLogout }) => {
    const select = useSelectItem(onLogout);
    return (
        <ul className="border-t border-gray-300 pt-3">
            {ITEMS.map((item) => (
                <li key={item.key}>
                    <button
                        type="button"
                        onClick={() => select(item, onClose)}
                        className="flex w-full cursor-pointer items-center gap-2 py-3 text-left text-xs"
                    >
                        <item.Icon className="h-4 w-4" />
                        {item.label}
                    </button>
                </li>
            ))}
        </ul>
    );
};