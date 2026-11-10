import { Link } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import { getSavedInterviewResult } from "../api/aiApi.js";
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";

const Match = () => {
    const { user } = useAuth();
    const userName = user?.name || "사용자";

    const { data: pet, loading, error } = useFetch(async () => {
        const res = await MatchApi.getMatchResult();

        const list = Array.isArray(res?.items)
            ? res.items
            : Array.isArray(res?.content)
                ? res.content
                : Array.isArray(res)
                    ? res
                    : [];
        const item = list[0];
        if (!item) return null;
        return {
            id: item.id ?? item.animalId,
            name: item.name ?? item.type,
            breed: item.breed ? item.breed.replace(/^\[.*?\]\s*/, "") : "",
            gender: item.gender,
            age: item.age,
            thumbnail: item.thumbnail ?? item.photoUrl,
            registeredAt: item.registeredAt,
        };
    }, []);


    const cachedMatch = MatchApi.getCachedMatchInfo();
    const interviewResult = getSavedInterviewResult();
    const recommendedBreed = cachedMatch?.breed || interviewResult?.recommendation || pet?.breed || "";

    if (loading) {
        return <p className="py-24 text-center text-sm text-gray-500">불러오는 중...</p>;
    }

    if (error) {
        return <p className="py-24 text-center text-sm text-gray-500">{error.message}</p>;
    }

    return (
        <div className="mx-auto max-w-[680px] px-6 py-12">
            <header className="mb-8 text-center">
                <h1 className="text-[32px] font-bold text-[#FF8D1B]">결과</h1>
                <p className="mt-2 text-sm text-gray-500">나와 가장 잘 맞는 반려동물 찾기</p>
            </header>

            {/* 상단 리포트 카드 */}
            <section className="rounded-[24px] border border-[#FFE7D1] bg-[#FFF9F2] px-6 py-8 text-center sm:px-10 sm:py-10">
                <h2 className="text-xl font-bold text-[#5C320A]">
                    {userName} 님의 성향과 잘 맞아요
                </h2>

                <div className="mx-auto mt-6 flex w-full max-w-[320px] flex-col items-center justify-center rounded-[20px] border border-[#FFE7D1] bg-white px-8 py-6 shadow-xs">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#FFA54A]/30 bg-[#FFF5EA]">
                        <svg className="h-7 w-7 fill-[#FF8D1B]" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="5.5" cy="8.5" r="2" />
                            <circle cx="10" cy="5.5" r="2.2" />
                            <circle cx="14.5" cy="5.5" r="2.2" />
                            <circle cx="19" cy="8.5" r="2" />
                            <path d="M7 14.5c0-1.8 1.8-3.5 5-3.5s5 1.7 5 3.5c0 2.2-2 4.5-5 4.5s-5-2.3-5-4.5z" />
                        </svg>
                    </div>
                    <span className="mt-3 text-xs font-medium text-[#8C5E35]">추천 견종</span>
                    <span className="mt-1 text-2xl font-bold text-[#FF8D1B]">
                        {recommendedBreed || "추천 정보 없음"}
                    </span>
                </div>
            </section>

            {/* 하단 동물 카드 */}
            <section className="mt-8 rounded-[24px] border border-gray-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-10">
                <h2 className="text-center text-xl font-bold text-[#5C320A]">
                    이 아이는 어떠세요?
                </h2>

                {pet ? (
                    <div className="mt-6 flex flex-col items-center">
                        <Link
                            to={`/adopt/${pet.id}`}
                            className="block w-[340px] max-w-full text-inherit no-underline"
                        >
                            <SafeImage
                                src={pet.thumbnail}
                                alt={pet.name}
                                className="aspect-square w-full rounded-[16px] border border-gray-300 object-cover"
                            />
                            <p className="mt-3.5 mb-1 text-base">
                                <b>{pet.name}</b>
                                {pet.registeredAt && (
                                    <time className="ml-2 text-xs text-gray-500">{pet.registeredAt}</time>
                                )}
                            </p>
                            <p className="text-xs text-gray-600">{petSummary(pet)}</p>
                        </Link>
                    </div>
                ) : (
                    <p className="py-12 text-center text-sm text-gray-500">매칭된 동물이 없어요.</p>
                )}
            </section>
        </div>
    );
};

export default Match;
