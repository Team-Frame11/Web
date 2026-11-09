import { Link } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import { petSummary } from "../utils/formatPet.js";

const normalizePet = (p) => {
    if (!p) return null;
    const id = p.id ?? p.animalId;
    const name = p.name ?? p.type;
    const breed = (p.breed ? p.breed.replace(/^\[.*?\]\s*/, "") : null) ?? p.type;
    const gender = p.gender;
    const age = p.age;
    const thumbnail = p.thumbnail ?? p.photoUrl ?? p.image ?? (Array.isArray(p.images) ? p.images[0] : null);

    let noticePeriodStr = "";
    if (p.noticeStart && p.noticeEnd) {
        noticePeriodStr = `${p.noticeStart} ~ ${p.noticeEnd}`;
    } else {
        noticePeriodStr = p.noticePeriod ?? "";
    }

    const foundPlace = p.foundPlace ?? p.location ?? p.happenPlace;
    const note = p.note ?? p.specialNotes ?? p.feature ?? p.specialNote ?? p.memo;

    return {
        ...p,
        id,
        name,
        breed,
        gender,
        age,
        thumbnail,
        noticePeriod: noticePeriodStr,
        foundPlace,
        note,
    };
};

const fetchMatchedPet = async () => {
    const res = await MatchApi.getMatchResult();
    const item = res?.items?.[0] ?? res?.content?.[0] ?? (Array.isArray(res) ? res[0] : res);

    return item ? normalizePet(item) : null;
};

const Match = () => {
    const { data: pet, loading, error } = useFetch(fetchMatchedPet, []);

    if (loading) {
        return <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>;
    }

    if (error) {
        return <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>;
    }

    if (!pet) {
        return <p className="py-20 text-center text-sm text-gray-500">매칭된 동물 정보가 없어요.</p>;
    }

    return (
        <div className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
            <Link
                to={`/adopt/${pet.id}`}
                className="group flex flex-col gap-8 text-inherit no-underline sm:flex-row sm:items-start md:gap-12"
            >
                <SafeImage
                    src={pet.thumbnail}
                    alt={pet.name}
                    className="aspect-square w-full shrink-0 rounded-[20px] border border-gray-400 bg-[#EAEAEA] object-cover sm:w-[280px] md:w-[310px]"
                />
                <div className="flex flex-1 flex-col pt-1">
                    <h2 className="text-3xl font-bold tracking-tight text-black sm:text-4xl md:text-[38px] leading-tight">
                        {pet.name}
                    </h2>
                    <p className="mt-2 text-sm font-medium text-gray-700 sm:text-base">
                        {petSummary(pet)}
                    </p>

                    <dl className="mt-6 flex flex-col gap-3 text-lg font-normal text-black sm:mt-8 sm:gap-4 sm:text-2xl">
                        <div className="flex items-center gap-6 sm:gap-8">
                            <dt className="shrink-0 font-medium text-black">공고기간</dt>
                            <dd>{pet.noticePeriod}</dd>
                        </div>
                        <div className="flex items-center gap-6 sm:gap-8">
                            <dt className="shrink-0 font-medium text-black">발견장소</dt>
                            <dd>{pet.foundPlace}</dd>
                        </div>
                        <div className="flex items-center gap-6 sm:gap-8">
                            <dt className="shrink-0 font-medium text-black">특이사항</dt>
                            <dd>{pet.note}</dd>
                        </div>
                    </dl>
                </div>
            </Link>
        </div>
    );
};

export default Match;
