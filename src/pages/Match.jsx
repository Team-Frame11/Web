import { Link, useLocation } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import { getSavedInterviewResult } from "../api/aiApi.js";
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";

const Match = () => {
    const location = useLocation();
    const { user } = useAuth();
    const userName = user?.name || "사용자";

    // 1. location.state, aiApi getSavedInterviewResult, sessionStorage에서 결과 추출
    const interviewResult =
        location.state?.interviewResult ||
        location.state?.result ||
        (location.state?.total !== undefined ? location.state : null) ||
        getSavedInterviewResult();

    const cachedMatch = MatchApi.getCachedMatchInfo();

    // 2. URL 쿼리 파라미터(?total=true/false 또는 ?status=success/fail) 지원 (개발 및 테스트 지원)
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

    // 3. 적격인 경우에만 추천 동물 조회 (부적격 시 조회 건너뜀)
    const { data: pet, loading: petLoading } = useFetch(async () => {
        if (!isEligible) return null;
        try {
            const res = await MatchApi.getMatchResult(interviewResult);
            const item = res?.items?.[0] ?? res?.content?.[0] ?? (Array.isArray(res) ? res[0] : res);
            if (!item) return null;

            return {
                id: item.id ?? item.animalId,
                name: item.name ?? item.type ?? (item.breed ? item.breed.replace(/^\[.*?\]\s*/, "") : "반려동물"),
                breed: item.breed ? item.breed.replace(/^\[.*?\]\s*/, "") : "",
                gender: item.gender,
                age: item.age,
                thumbnail: item.thumbnail ?? item.photoUrl,
                registeredAt: item.registeredAt,
            };
        } catch (e) {
            console.warn("매칭 동물 정보 조회 건너뜀 또는 실패:", e?.message);
            return null;
        }
    }, [isEligible]);

    const recommendedBreed = isEligible
        ? (interviewResult?.recommendation || cachedMatch?.breed || pet?.breed || "")
        : "없음";

    const totalVerdict =
        interviewResult?.total_verdict ||
        interviewResult?.verdict ||
        (isEligible
            ? "최종 판정: 적격. 설문과 면접을 종합하면 돌봄 계획이 구체적이고 책임감이 높아 입양 적합으로 판단됩니다."
            : "최종 판정: 부적격. 설문과 면접을 종합한 결과, 현재 생활 패턴과 돌봄 준비도가 다소 부족하여 반려동물 입양에 신중한 준비가 필요합니다.");

    return (
        <div className="mx-auto max-w-[680px] px-6 py-12">
            <header className="mb-8 text-center">
                <h1 className="text-[32px] font-bold text-[#FF8D1B]">결과</h1>
                <p className="mt-2 text-sm text-gray-500">나와 가장 잘 맞는 반려동물 찾기</p>
            </header>

            {/* 상단 결과 카드 (Frame 75) */}
            <section className="rounded-[24px] border border-[#FFE7D1] bg-[#FFF9F2] px-6 py-8 text-center sm:px-10 sm:py-10">
                <h2 className="text-xl sm:text-[22px] font-bold text-[#5C320A]">
                    {isEligible
                        ? `${userName} 님의 성향과 잘 맞아요`
                        : `${userName} 님의 성향과 맞는 아이가 없어요`}
                </h2>

                {/* 추천 견종 카드 (Frame 349) */}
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
                        {isEligible ? (recommendedBreed || "추천 정보 없음") : "없음"}
                    </span>
                </div>

                {/* 사용자 특징 타이틀 */}
                <h3 className="mt-8 mb-4 text-center text-lg sm:text-xl font-bold text-[#5C320A]">
                    {userName} 님의 특징이에요
                </h3>

                {/* 면접 대화 결과 / total_verdict 카드 (Frame 351) */}
                <div className="mx-auto w-full max-w-[480px] rounded-[20px] border border-[#FFE7D1] bg-white p-6 sm:p-7 shadow-xs text-left">
                    <p className="text-sm sm:text-base leading-relaxed text-gray-700 break-keep whitespace-pre-wrap">
                        {totalVerdict}
                    </p>
                </div>
            </section>

            {/* 하단 추천 동물 카드: 적격(total === true)일 때만 표시 */}
            {isEligible && (
                <section className="mt-8 rounded-[24px] border border-gray-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-10">
                    <h2 className="text-center text-xl font-bold text-[#5C320A]">
                        이 아이는 어떠세요?
                    </h2>

                    {petLoading ? (
                        <p className="py-12 text-center text-sm text-gray-400">매칭 동물을 찾는 중입니다...</p>
                    ) : pet ? (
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
            )}
        </div>
    );
};

export default Match;
