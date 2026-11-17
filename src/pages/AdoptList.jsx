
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
        <div className="mx-auto max-w-[1200px] px-6 pt-12">
            <Link to="/survey" className="block text-inherit no-underline">
                <section className="flex h-[320px] cursor-pointer flex-col justify-end rounded-[20px] border-2 border-gray-200 px-8 pb-10 transition-colors hover:border-[#FF8D1B]">
                    <p className="mb-3 text-sm font-medium">
                        잇다의 독보적인 기능 <span className="text-[#FF8D1B]">PBI검사</span>
                    </p>
                    <h1 className="text-[32px] font-bold leading-[1.3] text-[#FF8D1B] md:text-[36px]">
                        PBI검사를 통해<br />마음이 맞는 가족을 찾으세요!
                    </h1>
                </section>
            </Link>

            <div className="my-8 flex gap-3">
                {FILTERS.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => {
                            setSpecies(f.value);
                            setPage(1);
                        }}
                        className={`cursor-pointer rounded-md px-5 py-2 text-sm font-medium transition-colors ${
                            species === f.value
                                ? "bg-[#FF8D1B] text-white"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {loading && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}
            {data?.items.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 동물이 없어요.</p>}

            <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                {data?.items.map((p) => (
                    <li key={p.id}>
                        <Link to={`/adopt/${p.id}`} className="block text-inherit no-underline">
                            <SafeImage
                                src={p.thumbnail}
                                alt={p.name}
                                className="aspect-[190/184] w-full rounded-md border border-gray-300 object-cover"
                            />
                            <p className="mt-2.5 mb-1 text-base">
                                <b>{p.breed || p.name}</b>
                            </p>
                            <p className="text-xs text-gray-600">{petSummary(p)}</p>
                        </Link>
                    </li>
                ))}
            </ul>

            <Pagination page={page} totalPages={data?.totalPages ?? 1} onChange={setPage} />
        </div>
    );
};

export default AdoptList;
