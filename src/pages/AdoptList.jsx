import { useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
import useFetch from "../hooks/useFetch";
import { fetchPets } from "../api/petApi";
import { petSummary } from "../utils/formatPet";
import pbiBannerDog from "../assets/pbi-banner-dog.png";
import { useAuth } from "../auth/AuthContext";

const FILTERS = [
    { label: "전체", value: "all" },
    { label: "고양이", value: "cat" },
    { label: "강아지", value: "dog" },
    { label: "그 외 동물", value: "etc" },
];

const SkeletonCard = () => (
    <li className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="aspect-[190/184] w-full animate-pulse bg-gray-200" />
        <div className="space-y-2 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
        </div>
    </li>
);

const AdoptList = () => {
    const [species, setSpecies] = useState("all");
    const [page, setPage] = useState(1);
    const { data, loading, error } = useFetch(() => fetchPets({ species, page }), [species, page]);

    const { hasCompletedPbi } = useAuth();
    const showSkeleton = loading && !data;

    return (
        <div className="mx-auto max-w-[1200px] px-6 pt-12 pb-16">
            <Link
                to={hasCompletedPbi ? "/match" : "/survey"}
                className="group relative flex h-72 flex-col items-start justify-end overflow-hidden rounded-3xl border-2 border-white px-5 pb-6 no-underline shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:h-[320px] sm:px-8 sm:pb-10"
            >
                <img
                    src={pbiBannerDog}
                    alt=""
                    className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover object-[center_34%] transition-[filter] duration-200 group-hover:blur-sm group-focus-visible:blur-sm motion-reduce:transition-none"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-white/95 via-white/70 via-35% to-transparent to-80%" />
                <div className="relative min-w-0 transition-[filter] duration-200 group-hover:blur-sm group-focus-visible:blur-sm motion-reduce:transition-none">
                    <p className="mb-3 text-sm font-medium text-black">
                        잇다의 독보적인 기능 <span className="text-[#FF8D1B]">나의 가족은?</span>
                    </p>
                    <h1 className="text-2xl leading-[1.3] font-bold text-[#FF8D1B] sm:text-[32px] md:text-[36px]">
                        성향 검사를 통해<br />마음이 맞는 가족을 찾으세요!
                    </h1>
                </div>
                <div className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
                    <span className="rounded-full bg-white/95 px-5 py-3 text-base font-bold text-orange-400 shadow-sm sm:px-6 sm:text-lg">
                        PBI 검사하기 <span aria-hidden="true">→</span>
                    </span>
                </div>
            </Link>

            <div className="mt-10 mb-8 text-center">
                <h2 className="text-2xl font-bold text-[#333] md:text-[28px]">입양을 기다리는 아이들</h2>
                <span className="mx-auto mt-3 block h-1 w-10 rounded-full bg-[#FF8D1B]" />
            </div>

            <div className="mb-8 flex flex-wrap justify-center gap-3">
                {FILTERS.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => {
                            setSpecies(f.value);
                            setPage(1);
                        }}
                        className={`cursor-pointer rounded-full px-6 py-2 text-sm font-semibold transition-colors ${
                            species === f.value
                                ? "bg-[#FF8D1B] text-white"
                                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {showSkeleton && (
                <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </ul>
            )}

            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}
            {data?.items.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 동물이 없어요.</p>}

            <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                {data?.items.map((p) => (
                    <li key={p.id}>
                        <Link
                            to={`/adopt/${p.id}`}
                            className="block overflow-hidden rounded-2xl border border-gray-200 bg-white text-inherit no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                        >
                            <SafeImage
                                src={p.thumbnail}
                                alt={p.breed || p.name}
                                blurred={p.hide}
                                className="aspect-[190/184] w-full object-cover"
                            />
                            <div className="p-4">
                                <p className="mb-1 text-base font-bold text-[#333]">{p.breed || p.name}</p>
                                <p className="text-xs text-gray-500">{petSummary(p)}</p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            <Pagination page={page} totalPages={data?.totalPages ?? 1} onChange={setPage} />
        </div>
    );
};

export default AdoptList;