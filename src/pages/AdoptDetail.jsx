import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ShelterModal from "../components/ShelterModal/ShelterModal";
import ImageCarousel from "../components/ImageCarousel/ImageCarousel";
import SafeImage from "../components/SafeImage/SafeImage";
import useFetch from "../hooks/useFetch";
import { fetchPet } from "../api/petApi";
import { noticePeriod, petSummary } from "../utils/formatPet";

const AdoptDetail = () => {
    const { id } = useParams();
    const { data: pet, loading, error } = useFetch(() => fetchPet(id), [id]);
    const [shelterOpen, setShelterOpen] = useState(false);

    useEffect(() => setShelterOpen(false), [id]);

    if (loading) return <p className="py-40 text-center text-sm text-gray-500">불러오는 중...</p>;
    if (error) return <p className="py-40 text-center text-sm text-gray-500">{error.message}</p>;

    const rows = [
        ["공고기간", noticePeriod(pet)],
        ["발견장소", pet.foundPlace],
        ["관할기관", pet.jurisdiction],
        ["특이사항", pet.note],
        ["접종유무", pet.vaccinated],
        ["중성화", pet.neutered],
        ["입양문의", pet.contact],
    ];

    return (
        <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-center gap-16 px-6 pt-12 pb-40 lg:flex-row lg:pt-[120px]">
            <ImageCarousel
                images={pet.images}
                alt={pet.name}
                frameClassName="h-[494px] w-[400px] max-w-full rounded-lg"
            />

            <section>
                <button
                    type="button"
                    onClick={() => setShelterOpen(true)}
                    className="flex cursor-pointer items-center gap-3.5 text-xl"
                >
                    <SafeImage src={pet.shelter.logo} alt="" className="h-[52px] w-[52px] rounded-full border border-gray-800 object-cover" />
                    <span>{pet.shelter.name}</span>
                </button>
                <h1 className="mt-5 mb-1.5 text-4xl font-bold">{pet.name}</h1>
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
            {shelterOpen && <ShelterModal shelterId={pet.shelter.id} onClose={() => setShelterOpen(false)} />}
        </div>
    );
};

export default AdoptDetail;