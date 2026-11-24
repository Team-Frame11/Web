import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ShelterModal from "../components/ShelterModal/ShelterModal";
import ImageCarousel from "../components/ImageCarousel/ImageCarousel";
import SafeImage from "../components/SafeImage/SafeImage";
import AdoptionLocationMap from "../components/AdoptionLocationMap.jsx";
import useFetch from "../hooks/useFetch";
import { fetchPet } from "../api/petApi";
import { petSummary } from "../utils/formatPet";
import defaultLogo from "../assets/shelter-default.png";

const AdoptDetailContent = ({ id }) => {
    const navigate = useNavigate();
    const { data: pet, loading, error } = useFetch(() => fetchPet(id), [id]);
    const [shelterOpen, setShelterOpen] = useState(false);
    const [revealed, setRevealed] = useState(false);

    const goBack = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            navigate("/adopt");
        }
    };

    const backButton = (
        <button
            type="button"
            onClick={goBack}
            className="mx-auto mt-8 flex w-full max-w-[1100px] cursor-pointer items-center gap-1 px-6 text-base font-medium text-gray-600 hover:text-gray-900 lg:mt-10"
        >
            <span aria-hidden="true">←</span>
            <span>뒤로가기</span>
        </button>
    );

    if (loading) {
        return (
            <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-center gap-16 px-6 py-24 lg:flex-row">
                <div className="h-[494px] w-[400px] max-w-full animate-pulse rounded-2xl bg-gray-200" />
                <div className="w-full max-w-[420px] space-y-4">
                    <div className="h-8 w-1/2 animate-pulse rounded bg-gray-200" />
                    <div className="h-10 w-2/3 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                    <div className="h-40 w-full animate-pulse rounded-2xl bg-gray-100" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <>
                {backButton}
                <p className="py-40 text-center text-sm text-gray-500">{error.message}</p>
            </>
        );
    }

    if (!pet) return null;

    const rows = [
        ["공고번호", pet.noticeNumber],
        ["발견장소", pet.foundPlace],
        ["관할기관", pet.jurisdiction],
        ["색상", pet.color],
        ["접종유무", pet.vaccinated],
        ["중성화", pet.neutered],
        ["입양문의", `${pet.center} ${pet.contact}`],
    ];

    const shelterHeader = (
        <>
            <SafeImage
                src={pet.shelter?.logo ?? defaultLogo}
                alt=""
                className="h-[52px] w-[52px] rounded-full border border-gray-200 object-cover"
            />
            <span className="font-semibold">{pet.center}</span>
        </>
    );

    return (
        <>
            {backButton}
            <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-center gap-16 px-6 pt-8 pb-10 lg:flex-row lg:pt-[80px]">
                <div className="relative">
                    <ImageCarousel
                        images={pet.images}
                        alt={pet.breed || pet.name}
                        blurred={pet.hide && !revealed}
                        frameClassName="h-[494px] w-[400px] max-w-full rounded-2xl shadow-sm"
                    />
                    {pet.hide && revealed  && (
                        <button
                            type="button"
                            onClick={() => setRevealed(false)}
                            aria-label="모자이크 해제"
                            title="모자이크 해제"
                            className="absolute top-3 right-3 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/90 text-gray-700 shadow-md hover:bg-white"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="5" y="11" width="14" height="10" rx="2" />
                                <path d="M8 8V5.6a4 4 0 0 1 8 0v4" />
                            </svg>
                        </button>
                    )}
                    {pet.hide && !revealed && (
                        <button
                            type={"button"}
                            onClick={() => setRevealed(true)}
                            aria-label="모자이크"
                            title="모자이크"
                            className="absolute top-3 right-3 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/90 text-gray-700 shadow-md hover:bg-white"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="5" y="11" width="14" height="10" rx="2" />
                                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                            </svg>
                        </button>
                    )}
                </div>

                <section>
                    {pet.shelter ? (
                        <button
                            type="button"
                            onClick={() => setShelterOpen(true)}
                            className="flex cursor-pointer items-center gap-3.5 rounded-full bg-[#FFF4E8] py-1.5 pr-5 pl-1.5 text-lg transition-shadow hover:shadow-md"
                        >
                            {shelterHeader}
                        </button>
                    ) : (
                        <div className="flex items-center gap-3.5 text-lg">
                            {shelterHeader}
                        </div>
                    )}

                    <h1 className="mt-5 mb-1.5 text-4xl font-bold text-[#333]">{pet.breed || pet.name}</h1>
                    <p className="mb-6 text-sm text-gray-500">{petSummary(pet)}</p>

                    <dl className="grid">
                        {rows.map(([k, v]) => (
                            <div key={k} className="flex gap-9 border-b border-gray-100 py-3 text-lg last:border-b-0">
                                <dt className="min-w-20 text-gray-500">{k}</dt>
                                <dd className="text-[#333]">{v}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                {shelterOpen && pet.shelter && (
                    <ShelterModal
                        shelterId={pet.shelter.id}
                        onClose={() => setShelterOpen(false)}
                    />
                )}
            </div>
            <AdoptionLocationMap
                center={pet.center}
                address={pet.shelter?.address}
                jurisdiction={pet.jurisdiction}
            />
        </>
    );
};

export default function AdoptDetail() {
    const { id } = useParams();
    return <AdoptDetailContent key={id} id={id} />;
}