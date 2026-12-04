import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
import RecentPostPanel from "../components/RecentPostPanel.jsx";
import useFetch from "../hooks/useFetch";
import { fetchPets } from "../api/petApi";
import { petSummary } from "../utils/formatPet";
import { useAuth } from "../auth/AuthContext";

const SLIDES = [
    { src: "/banners/banner-1.jpg", lines: ["모든 반려동물이", "따뜻한 품에"] },
    { src: "/banners/banner-2.jpg", lines: ["새로운 가족을", "기다리고 있어요"] },
    { src: "/banners/banner-3.jpg", lines: ["작은 관심이", "큰 사랑이 됩니다"] },
];

const iconProps = {
    width: 40,
    height: 40,
    viewBox: "0 0 132 131",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
};

const UsersIcon = () => (
    <svg {...iconProps}>
        <circle cx="46" cy="48" r="17" />
        <circle cx="84" cy="36" r="17" />
        <path d="M20 102C20 84 31 74 46 74C61 74 72 84 72 102" />
        <path d="M72 70C78 66 86 66 92 69C101 74 108 84 108 100" />
    </svg>
);

const PictureBoardIcon = () => (
    <svg {...iconProps}>
        <rect x="24" y="20" width="84" height="92" rx="12" />
        <rect x="40" y="38" width="26" height="22" rx="3" />
        <path d="M78 42H92M78 56H92M40 76H92M40 92H78" />
    </svg>
);

const OctagonAlertIcon = () => (
    <svg {...iconProps}>
        <path d="M46.9 19.5H85.1L112 46.4V84.6L85.1 111.5H46.9L20 84.6V46.4Z" />
        <path d="M66 42V70" />
        <path d="M66 88V89" />
    </svg>
);

const PawIcon = () => (
    <svg {...iconProps}>
        <ellipse cx="20" cy="64" rx="9" ry="13" transform="rotate(-25 20 64)" />
        <ellipse cx="45" cy="34" rx="10" ry="14" transform="rotate(-10 45 34)" />
        <ellipse cx="87" cy="34" rx="10" ry="14" transform="rotate(10 87 34)" />
        <ellipse cx="112" cy="64" rx="9" ry="13" transform="rotate(25 112 64)" />
        <path d="M66 68C52 68 36 84 36 98C36 109 45 113 53 111C60 109 62 107 66 107C70 107 72 109 79 111C87 113 96 109 96 98C96 84 80 68 66 68Z" />
    </svg>
);

const QUICK_MENUS = [
    { label: "입양하기", to: "/adopt", Icon: UsersIcon },
    { label: "실종/발견", to: "/post", Icon: PictureBoardIcon },
    { label: "보호소", to: "/shelter", Icon: OctagonAlertIcon },
    { label: "PBI 검사하기", to: "/survey", Icon: PawIcon },
];

const SectionTitle = ({ children, size = "text-2xl md:text-[28px]" }) => (
    <div className="mb-10 text-center">
        <h2 className={`${size} font-bold text-[#333]`}>{children}</h2>
        <span className="mx-auto mt-3 block h-1 w-10 rounded-full bg-[#FF8D1B]" />
    </div>
);

const SkeletonCard = () => (
    <li className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="aspect-[190/184] w-full animate-pulse bg-gray-200" />
        <div className="space-y-2 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
        </div>
    </li>
);

const Home = () => {
    const [slide, setSlide] = useState(0);
    const [page, setPage] = useState(1);

    const { user, isLoggedIn, isAuthLoading, hasCompletedPbi } = useAuth();

    const { data, loading, error } = useFetch(
        () => fetchPets({ page, size: 6 }),
        [page, isLoggedIn, user],
        !isAuthLoading
    );

    useEffect(() => {
        const timer = setInterval(() => {
            setSlide((s) => (s + 1) % SLIDES.length);
        }, 5000);

        return () => clearInterval(timer);
    }, []);

    const showSkeleton = isAuthLoading || (loading && !data);

    return (
        <div className="mx-auto max-w-[1200px] px-6 pt-14 pb-28 md:pt-20">
            <div className="grid overflow-hidden rounded-3xl border border-gray-200 shadow-sm md:grid-cols-[minmax(0,2fr)_minmax(290px,1fr)]">
                <section aria-label="홈 배너" className="relative min-h-[260px] overflow-hidden bg-gray-100 md:min-h-[360px]">
                    {SLIDES.map((s, i) => (
                        <div
                            key={s.src}
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                i === slide ? "opacity-100" : "opacity-0"
                            }`}
                            aria-hidden={i !== slide}
                        >
                            <SafeImage
                                src={s.src}
                                alt=""
                                className="h-full w-full object-cover"
                            />

                            <div className="absolute inset-0 bg-black/20" />

                            <h2 className="absolute bottom-10 left-8 text-[32px] font-bold leading-[1.25] text-white drop-shadow-md md:bottom-14 md:left-10 md:text-[44px]">
                                {s.lines.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </h2>
                        </div>
                    ))}

                    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
                        {SLIDES.map((s, i) => (
                            <button
                                key={s.src}
                                type="button"
                                aria-label={`${i + 1}번 배너 보기`}
                                onClick={() => setSlide(i)}
                                className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                                    i === slide ? "w-7 bg-white" : "w-2.5 bg-white/50"
                                }`}
                            />
                        ))}
                    </div>
                </section>
                <RecentPostPanel />
            </div>

            <section className="mt-16">
                <SectionTitle size="text-xl">퀵메뉴</SectionTitle>

                <ul className="flex flex-wrap justify-center gap-8 md:gap-16">
                    {QUICK_MENUS.map(({ label, to, Icon }) => (
                        <li key={label}>
                            <Link
                                to={to === "/survey" && hasCompletedPbi ? "/match" : to}
                                className="group flex w-24 flex-col items-center gap-3 text-inherit no-underline"
                            >
                                <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#FFF4E8] text-[#FF8D1B] shadow-sm transition-shadow duration-200 group-hover:shadow-md">
                                    <Icon />
                                </span>

                                <span className="text-center text-sm font-semibold text-[#333]">
                                    {label}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-24">
                <SectionTitle>보호소에서 보호중인 아이들</SectionTitle>

                {showSkeleton && (
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </ul>
                )}

                {!isAuthLoading && error && (
                    <p className="py-20 text-center text-sm text-gray-500">
                        {error.message}
                    </p>
                )}

                {!isAuthLoading && data?.items.length === 0 && (
                    <p className="py-20 text-center text-sm text-gray-500">
                        등록된 동물이 없어요.
                    </p>
                )}

                {!isAuthLoading && data?.items.length > 0 && (
                    <>
                        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                            {data.items.map((p) => (
                                <li key={p.id}>
                                    <Link
                                        to={`/adopt/${p.id}`}
                                        className="block overflow-hidden rounded-2xl border border-gray-200 bg-white text-inherit no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <SafeImage
                                            src={p.thumbnail}
                                            alt={p.breed || p.name}
                                            className="aspect-[190/184] w-full object-cover"
                                            blurred={p.hide}
                                        />

                                        <div className="p-4">
                                            <p className="mb-1 text-base font-bold text-[#333]">
                                                {p.breed || p.name}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {petSummary(p)}
                                            </p>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <Pagination
                            page={page}
                            totalPages={Math.max(1, data.totalPages ?? 1)}
                            onChange={setPage}
                        />
                    </>
                )}
            </section>
        </div>
    );
};

export default Home;