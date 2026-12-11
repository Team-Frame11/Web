import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import Dog from "../assets/ui/dog.svg"
import { getSavedInterviewResult } from "../api/aiApi.js";
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";

const RETRY_COOLDOWN_MS = 720 * 60 * 60 * 1000;

function formatRemainingTime(remainingMs) {
    if (remainingMs <= 0) return "00일 00시 00분";
    const totalMinutes = Math.ceil(remainingMs / (60 * 1000));
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minutes = totalMinutes % 60;
    const pad = (value) => String(value).padStart(2, "0");
    return `${pad(days)}일 ${pad(hours)}시 ${pad(minutes)}분`;
}

const Match = () => {
    const location = useLocation();
    const { user, hasCompletedPbi, lastCompletedAt, refreshRecommendationStatus } = useAuth();
    const userName = user?.name || "사용자";
    const [now, setNow] = useState(() => Date.now());

    const completedTimestamp = lastCompletedAt ? Date.parse(lastCompletedAt) : NaN;
    const hasValidCompletedAt = Number.isFinite(completedTimestamp);
    const remainingMs = hasValidCompletedAt
        ? completedTimestamp + RETRY_COOLDOWN_MS - now
        : null;

    useEffect(() => {
        if (!hasCompletedPbi || !hasValidCompletedAt) return;
        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 15000);
        return () => window.clearInterval(timer);
    }, [hasCompletedPbi, hasValidCompletedAt]);

    useEffect(() => {
        if (hasCompletedPbi && remainingMs !== null && remainingMs <= 0) {
            refreshRecommendationStatus();
        }
    }, [hasCompletedPbi, remainingMs, refreshRecommendationStatus]);

    const interviewResult =
        location.state?.interviewResult ||
        location.state?.result ||
        (location.state?.total !== undefined ? location.state : null) ||
        getSavedInterviewResult();

    const cachedMatch = MatchApi.getCachedMatchInfo();

    const searchParams = new URLSearchParams(location.search);
    const queryTotal = searchParams.get("total");
    const queryStatus = searchParams.get("status");

    let isEligible = true;
    if (queryTotal !== null) {
        isEligible = queryTotal === "true";
    } else if (queryStatus !== null) {
        isEligible = queryStatus !== "fail" && queryStatus !== "false";
    } else if (interviewResult?.total !== undefined) {
        isEligible = Boolean(interviewResult.total);
    }

    const { data: fetchedPets, loading: petLoading } = useFetch(async () => {
        if (!isEligible) return [];
        try {
            const res = await MatchApi.getMatchResult(interviewResult);
            const items = res?.items ?? res?.content ?? (Array.isArray(res) ? res : res ? [res] : []);
            if (!Array.isArray(items) || items.length === 0) return [];

            return items
                .filter(Boolean)
                .map((item) => ({
                    id: item.id ?? item.animalId,
                    name: item.name ?? item.type ?? (item.breed ? item.breed.replace(/^\[.*?\]\s*/, "") : "반려동물"),
                    breed: item.breed ? item.breed.replace(/^\[.*?\]\s*/, "") : "",
                    gender: item.gender,
                    age: item.age,
                    thumbnail: item.thumbnail ?? item.photoUrl,
                    registeredAt: item.registeredAt,
                }));
        } catch (e) {
            console.warn("매칭 동물 정보 조회 건너뜀 또는 실패:", e?.message);
            return [];
        }
    }, [isEligible]);

    const pets = Array.isArray(fetchedPets) ? fetchedPets : [];

    const recommendedBreed = isEligible
        ? (interviewResult?.recommendation || cachedMatch?.breed || pets?.[0]?.breed || "")
        : "없음";

    const totalVerdict =
        interviewResult?.total_verdict ||
        interviewResult?.verdict || "";
    return (
        <div className="mx-auto max-w-4xl px-6 py-12">
            <header className="mb-8 text-center">
                <h1 className="text-[32px] font-bold text-[#FF8D1B]">결과</h1>
                <p className="mt-2 text-sm text-gray-500">나와 가장 잘 맞는 반려동물 찾기</p>
                {hasCompletedPbi && hasValidCompletedAt && remainingMs > 0 && (
                    <div className="mt-4">
                        <p className="text-sm font-semibold text-gray-900">
                            다음 PBI 검사 가능 기간까지
                        </p>
                        <p className="mt-1 text-2xl font-bold text-[#FF8D1B]">
                            {formatRemainingTime(remainingMs)}
                        </p>
                    </div>
                )}
                {hasCompletedPbi && !hasValidCompletedAt && (
                    <div className="mt-4">
                        <p className="text-sm font-semibold text-gray-900">
                            현재 재검사 대기 중입니다.
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            완료 기준일 정보가 없어 남은 기간을 표시할 수 없습니다.
                        </p>
                    </div>
                )}
            </header>

            <section className="mx-auto max-w-170 rounded-[24px] border border-[#FFE7D1] bg-[#FFF9F2] px-6 py-8 text-center sm:px-10 sm:py-10">
                <h2 className="text-xl sm:text-[22px] font-bold text-[#5C320A]">
                    {isEligible
                        ? `${userName} 님의 성향과 잘 맞아요`
                        : `${userName} 님의 성향과 맞는 아이가 없어요`}
                </h2>

                <div className="mx-auto mt-6 flex w-full max-w-[320px] flex-col items-center justify-center rounded-[20px] border border-[#FFE7D1] bg-white px-8 py-6 shadow-xs">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#FFA54A]/30 bg-[#FFF5EA]">
                        <img src={Dog} alt="" className={"w-10 [#FF8D1B]"}/>
                    </div>
                    <span className="mt-3 text-xs font-medium text-[#8C5E35]">추천 견종</span>
                    <span className="mt-1 text-2xl font-bold text-[#FF8D1B]">
                        {isEligible ? (recommendedBreed || "추천 정보 없음") : "없음"}
                    </span>
                </div>

                <h3 className="mt-8 mb-4 text-center text-lg sm:text-xl font-bold text-[#5C320A]">
                    {userName} 님의 특징이에요
                </h3>

                <div className="mx-auto w-full max-w-[480px] rounded-[20px] border border-[#FFE7D1] bg-white p-6 sm:p-7 shadow-xs text-left">
                    <p className="text-sm sm:text-base leading-relaxed text-gray-700 break-keep whitespace-pre-wrap">
                        {totalVerdict}
                    </p>
                </div>
            </section>

            {isEligible && (
                <section className="mt-8 rounded-3xl border border-gray-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-10">
                    <h2 className="text-center text-xl font-bold text-[#5C320A]">
                        이 아이들은 어떠세요?
                        {!petLoading && pets.length > 0 && (
                            <span className="ml-2 text-sm font-medium text-[#FF8D1B]">
                                ({pets.length}마리)
                            </span>
                        )}
                    </h2>

                    {petLoading ? (
                        <p className="py-12 text-center text-sm text-gray-400">매칭 동물을 찾는 중입니다...</p>
                    ) : pets.length > 0 ? (
                        <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                            {pets.map((pet) => (
                                <li key={pet.id}>
                                    <Link
                                        to={`/adopt/${pet.id}`}
                                        className="block overflow-hidden rounded-2xl border border-gray-200 bg-white text-inherit no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <SafeImage
                                            src={pet.thumbnail}
                                            alt={pet.name}
                                            className="aspect-square w-full object-cover"
                                        />
                                        <div className="p-4">
                                            <p className="mb-1 text-base">
                                                <b>{pet.name}</b>
                                                {pet.registeredAt && (
                                                    <time className="ml-2 text-xs text-gray-500">{pet.registeredAt}</time>
                                                )}
                                            </p>
                                            <p className="text-xs text-gray-600">{petSummary(pet)}</p>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-12 text-center text-sm text-gray-500">매칭된 동물이 없어요.</p>
                    )}
                </section>
            )}
        </div>
    );
};

export default Match;
