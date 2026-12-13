import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQueries, useQuery } from "@tanstack/react-query";
import ImageCarousel from "../ImageCarousel/ImageCarousel";
import Pagination from "../Pagination/Pagination";
import SafeImage from "../SafeImage/SafeImage";
import { ShelterMapFrame } from "../AdoptionLocationMap.jsx";
import { fetchShelterAnimals, fetchPet, fetchShelter } from "../../api/petApi";
import { petSummary } from "../../utils/formatPet";

const PAGE_SIZE = 12;
const STALE = 5 * 60 * 1000;

const Row = ({ k, children, labelW = "min-w-14" }) => (
    <div className="flex gap-10">
        <dt className={`${labelW} text-gray-500`}>{k}</dt>
        <dd>{children}</dd>
    </div>
);

const ShelterModal = ({ shelterId, onClose }) => {
    const [page, setPage] = useState(1);

    const { data: shelter, error } = useQuery({
        queryKey: ["shelter", shelterId],
        queryFn: () => fetchShelter(shelterId),
        staleTime: STALE,
    });

    const { data: matched } = useQuery({
        queryKey: ["shelterAnimals", shelter?.centerNames],
        queryFn: () => fetchShelterAnimals(shelter.centerNames),
        enabled: !!shelter && !shelter.photoOnly,
        staleTime: STALE,
    });

    const pageItems = useMemo(
        () => (matched ? matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : []),
        [matched, page]
    );

    const detailQueries = useQueries({
        queries: pageItems.map((a) => ({
            queryKey: ["pet", a.id],
            queryFn: () => fetchPet(a.id),
            staleTime: STALE,
        })),
    });

    const pets = pageItems.map((a, i) => {
        const d = detailQueries[i]?.data;
        return d
            ? { ...a, color: d.color, neutered: d.neutered, state: d.state, foundPlace: d.foundPlace }
            : a;
    });

    const totalPages = Math.max(1, Math.ceil((matched?.length ?? 0) / PAGE_SIZE));

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener("keydown", onKey);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-6" onClick={onClose}>
            <div
                className="relative h-[min(800px,100%)] w-[min(960px,100%)] overflow-hidden rounded-[32px] bg-white"
                onClick={(e) => e.stopPropagation()}
            >
                <button aria-label="닫기" onClick={onClose} className="absolute top-9 right-10 z-10 cursor-pointer text-3xl text-gray-600">✕</button>

                <div className="h-full overflow-y-auto scroll-smooth pt-[76px]">
                    {error && <p className="py-32 text-center text-gray-500">{error.message}</p>}
                    {!shelter && !error && <p className="py-32 text-center text-gray-500">불러오는 중...</p>}

                    {shelter && (
                        <>
                            <div className="mx-auto w-[min(720px,80%)]">
                                {shelter.images.length > 0 && (
                                    <div className="mb-8">
                                        <ImageCarousel
                                            images={shelter.images}
                                            alt={`${shelter.name} ${shelter.roadviewUrl ? "건물 외관 로드뷰" : "시설 사진"}`}
                                            frameClassName="aspect-[3/2] w-full rounded-2xl"
                                            imgClassName="object-contain bg-gray-50"
                                        />
                                        {shelter.roadviewUrl && (
                                            <a href={shelter.roadviewUrl} target="_blank" rel="noopener noreferrer"
                                               className="mt-2 block text-right text-sm text-gray-500 underline">
                                                카카오맵 로드뷰에서 보기 ↗
                                            </a>
                                        )}
                                    </div>
                                )}
                                <h2 className="mb-6 text-[32px] font-bold">{shelter.name}</h2>
                                <dl className="mb-7 grid gap-3.5 text-base">
                                    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-10 gap-y-3">
                                        <dt className="text-gray-500">위치</dt>
                                        <dd>{shelter.address}</dd>
                                        <dd className="col-span-2 empty:hidden">
                                            <ShelterMapFrame center={shelter.name} address={shelter.address} className="h-64 sm:h-72" />
                                        </dd>
                                    </div>
                                    <Row k="연락처">{shelter.phone}</Row>
                                    {shelter.hours && <Row k="운영시간">{shelter.hours}</Row>}
                                    {shelter.homepage && (
                                        <Row k="홈페이지">
                                            <a href={shelter.homepage} target="_blank" rel="noreferrer" className="underline">{shelter.homepage}</a>
                                        </Row>
                                    )}
                                </dl>
                            </div>

                            <a href="#sm-animals" className="mx-auto block w-[min(720px,80%)] rounded-[10px] bg-[#FF8D1B] py-4 text-center text-white no-underline">
                                기관 보호 동물
                            </a>
                        </>
                    )}

                    <ul id="sm-animals" className="mx-auto mt-14 grid w-[min(720px,80%)] gap-6">
                        {matched && matched.length === 0 && <li className="py-10 text-center text-sm text-gray-500">보호 중인 동물이 없어요.</li>}
                        {pets.map((a) => (
                            <li key={a.id}>
                                <Link to={`/adopt/${a.id}`} className="flex gap-4 text-inherit no-underline">
                                    <SafeImage src={a.thumbnail} alt={a.breed || a.name} className="h-[184px] w-[161px] rounded-lg object-cover" />
                                    <div>
                                        <h3 className="text-[22px] font-bold">{a.breed || a.name}</h3>
                                        <p className="mt-1 mb-5 text-sm">{petSummary(a)}</p>
                                        <dl className="grid gap-2 text-sm">
                                            <Row k="보호상태" labelW="min-w-[52px]">{a.state || "정보 없음"}</Row>
                                            <Row k="발견장소" labelW="min-w-[52px]">{a.foundPlace || "정보 없음"}</Row>
                                            <Row k="색상" labelW="min-w-[52px]">{a.color || "정보 없음"}</Row>
                                            <Row k="중성화" labelW="min-w-[52px]">{a.neutered || "정보 없음"}</Row>
                                        </dl>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <Pagination page={page} totalPages={totalPages} onChange={setPage} />
                </div>
            </div>
        </div>
    );
};

export default ShelterModal;
