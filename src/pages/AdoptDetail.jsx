import { useEffect, useState } from "react";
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
            className="mx-auto mt-8 flex w-full max-w-[1100px] cursor-pointer items-center gap-1 px-6 text-base text-gray-600 hover:text-gray-900 lg:mt-10"
        >
            <span aria-hidden="true">←</span>
            <span>뒤로가기</span>
        </button>
    );

    if (loading) {
        return <p className="py-40 text-center text-sm text-gray-500">불러오는 중...</p>;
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
                className="h-[52px] w-[52px] rounded-full border border-gray-800 object-cover"
            />
            <span>{pet.center}</span>
        </>
    );

    return (
        <>
            {backButton}
            <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-center gap-16 px-6 pt-8 pb-10 lg:flex-row lg:pt-[80px]">
                <ImageCarousel
                    images={pet.images}
                    alt={pet.breed || pet.name}
                    frameClassName="h-[494px] w-[400px] max-w-full rounded-lg"
                />

                <section>
                    {pet.shelter ? (
                        <button
                            type="button"
                            onClick={() => setShelterOpen(true)}
                            className="flex cursor-pointer items-center gap-3.5 text-xl"
                        >
                            {shelterHeader}
                        </button>
                    ) : (
                        <div className="flex items-center gap-3.5 text-xl">
                            {shelterHeader}
                        </div>
                    )}

                    <h1 className="mt-5 mb-1.5 text-4xl font-bold">{pet.breed || pet.name}</h1>
                    <p className="mb-5 text-xs">{petSummary(pet)}</p>

                    <dl className="grid gap-2">
                        {rows.map(([k, v]) => (
                            <div key={k} className="flex gap-9 text-xl">
                                <dt className="min-w-20 text-gray-500">{k}</dt>
                                <dd>{v}</dd>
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
