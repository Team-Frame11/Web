import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, Navigate, useLocation } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import { getRecommendedAnimals } from "../api/matchApi.js";
import Pagination from "../components/Pagination/Pagination.jsx";
import Dog from "../assets/ui/dog.svg"
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";

const PAGE_SIZE = 12;

function savedResult(userId) {
    if (userId == null) return null;
    try {
        const result = JSON.parse(sessionStorage.getItem("interview_result"));
        return String(result?.userId) === String(userId) ? result : null;
    } catch {
        return null;
    }
}

const Match = () => {
    const location = useLocation();
    const { user, isAuthLoading, isLoggedIn } = useAuth();
    const [page, setPage] = useState(1);
    const userName = user?.name || "사용자";
    const routedResult = location.state;
    const ownResult = user?.userId != null && String(routedResult?.userId) === String(user.userId);
    const interviewResult = routedResult?.previous
        ? null
        : ownResult ? routedResult : savedResult(user?.userId);
    const isEligible = interviewResult?.total !== false;
    const recommendations = useQuery({
        queryKey: ["pbiRecommendations", user?.userId, page],
        queryFn: () => getRecommendedAnimals(page, PAGE_SIZE),
        enabled: isLoggedIn && isEligible,
        staleTime: 0,
        refetchOnMount: "always",
        retry: false,
    });

    if (isAuthLoading) return <p role="status" className="py-24 text-center">로그인 상태를 확인하고 있어요.</p>;
    if (!isLoggedIn) return <Navigate to="/login" replace />;

    if (isEligible && (recommendations.isPending || (recommendations.isFetching && !recommendations.isFetchedAfterMount))) {
        return <p role="status" className="py-24 text-center">매칭 동물을 찾는 중입니다...</p>;
    }
    if (isEligible && recommendations.isError) {
        return (
            <div className="px-6 py-24 text-center">
                <p role="alert">추천 동물 목록을 불러오지 못했어요.</p>
                <button type="button" onClick={() => recommendations.refetch()} className="mt-4 cursor-pointer underline">
                    다시 불러오기
                </button>
            </div>
        );
    }
    if (!interviewResult && recommendations.data === null) {
        return (
            <div className="space-y-4 px-6 py-24 text-center">
                <p>저장된 추천 결과가 없어요.</p>
                <Link to="/survey" className="underline">PBI 검사하기</Link>
            </div>
        );
    }

    const pets = recommendations.data?.items ?? [];
    const normalizeBreed = (breed) => breed?.replace(/^\[.*?\]\s*/, "");
    const recommendedBreed = normalizeBreed(interviewResult?.recommendation || pets[0]?.breed);
    const totalVerdict = interviewResult?.total_verdict || interviewResult?.verdict;

    return (
        <div className="mx-auto max-w-4xl px-6 py-12">
            <header className="mb-8 text-center">
                <h1 className="text-[32px] font-bold text-[#FF8D1B]">결과</h1>
                <p className="mt-2 text-sm text-gray-500">나와 가장 잘 맞는 반려동물 찾기</p>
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

                {totalVerdict && (
                    <>
                        <h3 className="mt-8 mb-4 text-center text-lg font-bold text-[#5C320A]">
                            {userName} 님의 특징이에요
                        </h3>
                        <div className="mx-auto w-full max-w-[480px] rounded-[20px] border border-[#FFE7D1] bg-white p-6 shadow-xs">
                            <p className="whitespace-pre-wrap text-left text-sm leading-relaxed text-gray-700">
                                {totalVerdict}
                            </p>
                        </div>
                    </>
                )}
            </section>

            {isEligible && (
                <section className="mt-8 rounded-3xl border border-gray-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-10">
                    <h2 className="text-center text-xl font-bold text-[#5C320A]">
                        이 아이들은 어떠세요?
                    </h2>

                    {pets.length > 0 ? (
                        <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                            {pets.map((pet) => {
                                const name = normalizeBreed(pet.breed) || "반려동물";
                                return (
                                    <li key={pet.animalId}>
                                        <Link
                                            to={`/adopt/${pet.animalId}`}
                                            className="block overflow-hidden rounded-2xl border border-gray-200 text-inherit no-underline"
                                        >
                                            <SafeImage src={pet.photoUrl} alt={name} className="aspect-square w-full object-cover" />
                                            <div className="p-4">
                                                <p className="mb-1 font-semibold">{name}</p>
                                                <p className="text-xs text-gray-600">{petSummary(pet)}</p>
                                            </div>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="py-12 text-center text-sm text-gray-500">매칭된 동물이 없어요.</p>
                    )}
                    <Pagination page={page} totalPages={recommendations.data?.totalPages ?? 1} onChange={setPage} />
                </section>
            )}
        </div>
    );
};

export default Match;
