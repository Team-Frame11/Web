
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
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
    width: 28,
    height: 28,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
};

const UsersIcon = () => (
    <svg {...iconProps}>
        <circle cx="8" cy="8" r="3.2" />
        <path d="M2 19c0-3.2 2.6-5.2 6-5.2s6 2 6 5.2v.8H2v-.8z" />
        <circle cx="16.5" cy="8" r="2.8" />
        <path d="M15.5 13.9c2.8.2 4.5 1.8 4.5 4.6v.7h-3.8v-.7c0-1.8-.3-3.2-.7-4.6z" />
    </svg>
);

const PictureBoardIcon = () => (
    <svg
        {...iconProps}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2Z" />
        <path d="M7 7h6v6H7z" fill="currentColor" stroke="none" />
        <path d="M15 8h2M15 11h2M7 16h10" />
    </svg>
);

const OctagonAlertIcon = () => (
    <svg
        {...iconProps}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
        <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2.8" />
        <circle cx="12" cy="16" r="1.2" fill="currentColor" />
    </svg>
);

const PawIcon = () => (
    <svg {...iconProps}>
        <ellipse cx="12" cy="15.5" rx="5.5" ry="4.5" />
        <ellipse cx="5.5" cy="10" rx="2.3" ry="3" transform="rotate(-25 5.5 10)" />
        <ellipse cx="10" cy="6.5" rx="2.2" ry="3" transform="rotate(-10 10 6.5)" />
        <ellipse cx="15" cy="6.5" rx="2.2" ry="3" transform="rotate(10 15 6.5)" />
        <ellipse cx="18.5" cy="10" rx="2.3" ry="3" transform="rotate(25 18.5 10)" />
    </svg>
);

const QUICK_MENUS = [
    { label: "입양하기", to: "/adopt", Icon: UsersIcon },
    { label: "실종/발견", to: "/post", Icon: PictureBoardIcon },
    { label: "보호소", to: "/shelter", Icon: OctagonAlertIcon },
    { label: "나의 가족은?", to: "/survey", Icon: PawIcon },
];

const Home = () => {
    const [slide, setSlide] = useState(0);
    const [page, setPage] = useState(1);

    const { user, isLoggedIn, isAuthLoading } = useAuth();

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

    return (
        <div className="mx-auto max-w-[1200px] px-6 pt-10 pb-28">
            <section className="relative h-[220px] overflow-hidden rounded-[20px] border-2 border-gray-300 bg-gray-100 md:h-[300px]">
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

                        <h2
                            className="absolute bottom-10 left-8 text-[32px] font-bold leading-[1.25] text-white md:bottom-14 md:left-10 md:text-[44px]"
                            style={{
                                WebkitTextStroke: "1.5px rgba(70, 70, 70, 0.55)",
                                paintOrder: "stroke fill",
                            }}
                        >
                            {s.lines.map((line) => (
                                <span key={line} className="block">
                                    {line}
                                </span>
                            ))}
                        </h2>
                    </div>
                ))}

                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                    {SLIDES.map((s, i) => (
                        <button
                            key={s.src}
                            type="button"
                            aria-label={`${i + 1}번 배너 보기`}
                            onClick={() => setSlide(i)}
                            className={`h-2.5 w-2.5 cursor-pointer rounded-full border border-white transition-colors ${
                                i === slide ? "bg-white" : "bg-transparent"
                            }`}
                        />
                    ))}
                </div>
            </section>

            <section className="mt-10">
                <h2 className="mb-6 text-center text-xl font-medium">
                    퀵메뉴
                </h2>

                <ul className="flex flex-wrap justify-center gap-10 md:gap-16">
                    {QUICK_MENUS.map(({ label, to, Icon }) => (
                        <li key={label}>
                            {to ? (
                                <Link
                                    to={to}
                                    className="flex w-24 flex-col items-center gap-3 text-inherit no-underline"
                                >
                                    <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[#8C95A1] text-black transition-colors hover:border-[#FF8D1B] hover:text-[#FF8D1B]">
                                        <Icon />
                                    </span>

                                    <span className="text-center text-[13px] font-medium text-black">
                                        {label}
                                    </span>
                                </Link>
                            ) : (
                                <div
                                    aria-disabled="true"
                                    className="flex w-24 cursor-pointer flex-col items-center gap-3 text-black"
                                >
                                    <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[#8C95A1] text-black transition-colors hover:border-[#FF8D1B] hover:text-[#FF8D1B]">
                                        <Icon />
                                    </span>

                                    <span className="text-center text-[13px] font-medium text-black">
                                        {label}
                                    </span>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-24">
                <h2 className="mb-12 text-center text-[28px] font-medium">
                    보호소에서 보호중인 아이들
                </h2>

                {isAuthLoading && (
                    <p className="py-20 text-center text-sm text-gray-500">
                        로그인 정보를 확인하고 있어요...
                    </p>
                )}

                {!isAuthLoading && loading && (
                    <p className="py-20 text-center text-sm text-gray-500">
                        불러오는 중...
                    </p>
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
                                        className="block text-inherit no-underline"
                                    >
                                        <SafeImage
                                            src={p.thumbnail}
                                            alt={p.breed || p.name}
                                            className="aspect-[190/184] w-full rounded-md border border-gray-300 object-cover"
                                        />

                                        <p className="mt-2.5 mb-1 text-base">
                                            <b>{p.breed || p.name}</b>
                                        </p>

                                        <p className="text-xs text-gray-600">
                                            {petSummary(p)}
                                        </p>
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
