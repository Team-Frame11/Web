import { useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
import useFetch from "../hooks/useFetch";
import { fetchPets } from "../api/petApi";
import { petSummary } from "../utils/formatPet";

const FILTERS = [
    { label: "전체", value: "all" },
    { label: "고양이", value: "cat" },
    { label: "강아지", value: "dog" },
    { label: "그 외 동물", value: "etc" },
];

const AdoptList = () => {
    const [species, setSpecies] = useState("all");
    const [page, setPage] = useState(1);
    const { data, loading, error } = useFetch(() => fetchPets({ species, page }), [species, page]);

    return (
        <div className="mx-auto max-w-[1000px] px-6 pt-12">
            <section className="flex h-[238px] flex-col justify-end rounded-[20px] border-2 border-gray-600 px-7 pb-7">
                <p className="mb-3 text-xs">
                    잇다의 독보적인 기능 <span className="text-[#f2943a]">나의 가족은?</span>
                </p>
                <h1 className="text-[28px] leading-[1.3] font-bold text-[#f2943a]">
                    성향 검사를 통해<br />마음이 맞는 가족을 찾으세요!
                </h1>
            </section>

            <div className="my-7 ml-[22px] flex gap-3.5">
                {FILTERS.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => { setSpecies(f.value); setPage(1); }}
                        className={`h-5 w-[78px] cursor-pointer rounded text-[11px] ${species === f.value ? "bg-[#f2943a] text-white" : "bg-gray-100"}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {loading && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}
            {data?.items.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 동물이 없어요.</p>}

            <ul className="grid grid-cols-2 gap-x-6 gap-y-6 px-[22px] md:grid-cols-3 md:gap-x-14 md:gap-y-9">
                {data?.items.map((p) => (
                    <li key={p.id}>
                        <Link to={`/adopt/${p.id}`} className="block text-inherit no-underline">
                            <SafeImage src={p.thumbnail} alt={p.name} className="aspect-[190/184] w-full rounded-md border border-gray-300 object-cover" />
                            <p className="mt-2 mb-1 text-sm">
                                <b>{p.name}</b> <time className="ml-1.5 text-[10px] text-gray-500">{p.registeredAt}</time>
                            </p>
                            <p className="text-[11px] text-gray-600">{petSummary(p)}</p>
                        </Link>
                    </li>
                ))}
            </ul>

            <Pagination page={page} totalPages={data?.totalPages ?? 1} onChange={setPage} />
        </div>
    );
};

export default AdoptList;