import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ImageCarousel from "../ImageCarousel/ImageCarousel";
import Pagination from "../Pagination/Pagination";
import SafeImage from "../SafeImage/SafeImage";
import useFetch from "../../hooks/useFetch";
import { fetchShelter, fetchShelterPets } from "../../api/petApi";
import { petSummary } from "../../utils/formatPet";

const Row = ({ k, children, labelW = "min-w-14" }) => (
    <div className="flex gap-10">
        <dt className={`${labelW} text-gray-500`}>{k}</dt>
        <dd>{children}</dd>
    </div>
);

const ShelterModal = ({ shelterId, onClose }) => {
    const [page, setPage] = useState(1);
    const { data: shelter, error } = useFetch(() => fetchShelter(shelterId), [shelterId]);
    const { data: pets } = useFetch(() => fetchShelterPets(shelterId, page), [shelterId, page]);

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
                            <ImageCarousel
                                images={shelter.images}
                                alt={shelter.name}
                                dark
                                gap="gap-12"
                                imgClassName="object-cover"
                                frameClassName="aspect-[575/372] w-[575px] max-w-[60%] rounded-[10px] border border-black"
                            />

                            <div className="mx-auto w-[min(575px,60%)]">
                                <h2 className="mt-7 mb-3 text-[32px] font-bold">{shelter.name}</h2>
                                <dl className="mb-7 grid gap-3.5 text-base">
                                    <Row k="위치">{shelter.address}</Row>
                                    <Row k="연락처">{shelter.phone}</Row>
                                    <Row k="운영시간">{shelter.hours}</Row>
                                    <Row k="홈페이지">
                                        <a href={shelter.homepage} target="_blank" rel="noreferrer" className="underline">{shelter.homepage}</a>
                                    </Row>
                                </dl>
                            </div>

                            <a href="#sm-animals" className="mx-auto block w-[min(720px,80%)] rounded-[10px] bg-[#FF8D1B] py-4 text-center text-white no-underline">
                                기관 보호 동물
                            </a>
                        </>
                    )}

                    <ul id="sm-animals" className="mx-auto mt-14 grid w-[min(720px,80%)] gap-6">
                        {pets?.items.length === 0 && <li className="py-10 text-center text-sm text-gray-500">보호 중인 동물이 없어요.</li>}
                        {pets?.items.map((a) => (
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

                    <Pagination page={page} totalPages={pets?.totalPages ?? 1} onChange={setPage} />
                </div>
            </div>
        </div>
    );
};

export default ShelterModal;