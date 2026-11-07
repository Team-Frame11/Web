
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
import useFetch from "../hooks/useFetch";
import { fetchPets } from "../api/petApi";
import { petSummary } from "../utils/formatPet";

const SLIDES = [
    { src: "/banners/banner-1.jpg", lines: ["모든 반려동물이", "따뜻한 품에"] },
    { src: "/banners/banner-2.jpg", lines: ["새로운 가족을", "기다리고 있어요"] },
    { src: "/banners/banner-3.jpg", lines: ["작은 관심이", "큰 사랑이 됩니다"] },
];

const iconProps = {
    width: 26,
    height: 26,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
};

const UsersIcon = () => (
    <svg {...iconProps}>
        <circle cx="9" cy="8" r="3.4" />
        <path d="M2.5 19c0-3.4 2.9-5.6 6.5-5.6s6.5 2.2 6.5 5.6v.5h-13z" />
        <circle cx="17.5" cy="9" r="2.6" />
        <path d="M16.6 13.6c3 .1 5 1.9 5 4.9v1h-4.2v-.6c0-2-.3-3.7-.8-5.3z" />
    </svg>
);

const BuildingIcon = () => (
    <svg {...iconProps}>
        <path d="M4 3h10v6h6v12H4zm2 2v14h2v-3h4v3h6v-8h-6V5zm2 2h2v2H8zm0 4h2v2H8zm8 0h2v2h-2zm0 4h2v2h-2z" fillRule="evenodd" />
    </svg>
);

const AlertIcon = () => (
    <svg {...iconProps}>
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3.5h2v6h-2zm0 8h2v2h-2z" fillRule="evenodd" />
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
    { label: "실종/발견", to: "/post", Icon: BuildingIcon },
    { label: "보호소", to: "/shelter", Icon: AlertIcon },
    { label: "나의 가족은?", to: null, Icon: PawIcon },
];

const Home = () => {
    const [slide, setSlide] = useState(0);
    const [page, setPage] = useState(1);
    const { data, loading, error } = useFetch(() => fetchPets({ page, size: 6 }), [page]);

    useEffect(() => {
        const timer = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="mx-auto max-w-[1200px] px-6 pt-10 pb-28">
            <section className="relative h-[220px] overflow-hidden rounded-[20px] border-2 border-gray-300 bg-gray-100 md:h-[300px]">
                {SLIDES.map((s, i) => (
                    <div
                        key={s.src}
                        className={`absolute inset-0 transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0"}`}
                        aria-hidden={i !== slide}
                    >
                        <SafeImage src={s.src} alt="" className="h-full w-full object-cover" />
                        <h2
                            className="absolute bottom-10 left-8 text-[32px] font-bold leading-[1.25] text-white md:bottom-14 md:left-10 md:text-[44px]"
                            style={{ WebkitTextStroke: "1.5px rgba(70, 70, 70, 0.55)", paintOrder: "stroke fill" }}
                        >
                            {s.lines.map((line) => (
                                <span key={line} className="block">{line}</span>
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
                <h2 className="mb-6 text-center text-xl font-medium">퀵메뉴</h2>
                <ul className="flex justify-center gap-10 md:gap-16">
                    {QUICK_MENUS.map(({ label, to, Icon }) => (
                        <li key={label}>
                            {to ? (
                                <Link to={to} className="flex w-20 flex-col items-center gap-2 text-inherit no-underline">
                                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-gray-800 transition-colors hover:border-[#FF8D1B] hover:text-[#FF8D1B]">
                                        <Icon />
                                    </span>
                                    <span className="text-center text-[11px]">{label}</span>
                                </Link>
                            ) : (
                                <div
                                    className="flex w-20 cursor-default flex-col items-center gap-2 text-inherit"
                                    title="페이지 준비 중"
                                    aria-disabled="true"
                                >
                                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-gray-800">
                                        <Icon />
                                    </span>
                                    <span className="text-center text-[11px]">{label}</span>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-24">
                <h2 className="mb-12 text-center text-[28px] font-medium">보호소에서 보호중인 아이들</h2>

                {loading && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
                {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}
                {data?.items.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 동물이 없어요.</p>}

                <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                    {data?.items.map((p) => (
                        <li key={p.id}>
                            <Link to={`/adopt/${p.id}`} className="block text-inherit no-underline">
                                <SafeImage src={p.thumbnail} alt={p.name} className="aspect-[190/184] w-full rounded-md border border-gray-300 object-cover" />
                                <p className="mt-2.5 mb-1 text-base">
                                    <b>{p.name}</b>
                                </p>
                                <p className="text-xs text-gray-600">{petSummary(p)}</p>
                            </Link>
                        </li>
                    ))}
                </ul>

                <Pagination page={page} totalPages={data?.totalPages ?? 1} onChange={setPage} />
            </section>
        </div>
    );
};

export default Home;
