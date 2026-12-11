import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import Dog from "../assets/ui/dog.svg";
import PeakingDog from "../assets/peaking_dog.png";
import PeakingCat from "../assets/peaking_cat.png";
import { getSavedInterviewResult } from "../api/aiApi.js";
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";
import "./Match.css";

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

function formatAvailableAt(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}년 ${month}월 ${day}일 ${hours}:${minutes}`;
}

const Match = () => {
    const location = useLocation();
    const { user, hasCompletedPbi, lastCompletedAt, refreshRecommendationStatus } = useAuth();
    const userName = user?.name || "사용자";
    const [now, setNow] = useState(() => Date.now());
    const [activePanelIndex, setActivePanelIndex] = useState(0);
    const pageRef = useRef(null);
    const progressRef = useRef(null);

    const completedTimestamp = lastCompletedAt ? Date.parse(lastCompletedAt) : NaN;
    const hasValidCompletedAt = Number.isFinite(completedTimestamp);
    const nextAvailableTimestamp = hasValidCompletedAt
        ? completedTimestamp + RETRY_COOLDOWN_MS
        : null;
    const remainingMs = nextAvailableTimestamp !== null
        ? nextAvailableTimestamp - now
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

    const { data: fetchedAnalysis, loading: analysisLoading } = useFetch(async () => {
        const targetUserId = user?.userId ?? interviewResult?.userId ?? interviewResult?.user_id;
        if (!targetUserId) return null;
        try {
            return await MatchApi.getUserAnalysis(targetUserId);
        } catch (e) {
            console.warn("AI 분석 결과 조회 건너뜀 또는 실패:", e?.message);
            return null;
        }
    }, [user?.userId]);

    const pets = Array.isArray(fetchedPets) ? fetchedPets : [];

    useEffect(() => {
        const page = pageRef.current;
        const bar = progressRef.current;
        if (!page || !bar) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting || entry.intersectionRatio >= 0.12) {
                        entry.target.classList.add("match-panel-visible");
                    }
                }
            },
            { threshold: 0.12 }
        );

        page.querySelectorAll(".match-panel").forEach((panel) => observer.observe(panel));
        page.classList.add("match-reveals-ready");

        let frame = null;
        function updateProgress() {
            frame = null;
            const distance = Math.max(1, page.offsetHeight - window.innerHeight);
            const progress = Math.min(1, Math.max(0, -page.getBoundingClientRect().top / distance));
            bar.style.setProperty("--match-progress", String(progress));

            const panels = Array.from(page.querySelectorAll(".match-panel"));
            let nextActive = 0;
            let bestDist = Infinity;
            panels.forEach((panel, idx) => {
                const dist = Math.abs(panel.getBoundingClientRect().top - 64);
                if (dist < bestDist) {
                    bestDist = dist;
                    nextActive = idx;
                }
            });
            setActivePanelIndex(nextActive);
        }

        function scheduleProgress() {
            if (frame === null) frame = window.requestAnimationFrame(updateProgress);
        }

        window.addEventListener("scroll", scheduleProgress, { passive: true });
        window.addEventListener("resize", scheduleProgress);
        updateProgress();

        return () => {
            observer.disconnect();
            page.classList.remove("match-reveals-ready");
            window.removeEventListener("scroll", scheduleProgress);
            window.removeEventListener("resize", scheduleProgress);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, [isEligible, petLoading, pets.length]);

    useEffect(() => {
        const page = pageRef.current;
        if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let settleTimer = null;
        let isAutoAligning = false;

        const alignNearestPanel = () => {
            if (isAutoAligning) return;
            const panels = Array.from(page.querySelectorAll(".match-panel"));
            if (panels.length === 0) return;

            const currentY = window.scrollY;
            const viewportHeight = window.innerHeight;
            const maxScrollY = Math.max(0, document.documentElement.scrollHeight - viewportHeight);

            const snapPoints = [];
            for (let i = 0; i < panels.length; i += 1) {
                const panel = panels[i];
                const startY =
                    i === 0 ? 0 : Math.round(currentY + panel.getBoundingClientRect().top - 64);
                const tallScrollRoom = panel.offsetHeight - (viewportHeight - 64);

                if (tallScrollRoom > 24 && currentY >= startY - 2 && currentY <= startY + tallScrollRoom + 2) {
                    return;
                }

                snapPoints.push(startY);
                if (tallScrollRoom > 24) {
                    snapPoints.push(startY + tallScrollRoom);
                }
            }

            if (maxScrollY > 0) {
                snapPoints.push(maxScrollY);
            }

            let nearestY = snapPoints[0];
            let minDist = Math.abs(currentY - nearestY);
            for (const point of snapPoints) {
                const dist = Math.abs(currentY - point);
                if (dist < minDist) {
                    minDist = dist;
                    nearestY = point;
                }
            }

            if (minDist > 2) {
                isAutoAligning = true;
                window.scrollTo({ top: nearestY, behavior: "smooth" });
                window.setTimeout(() => {
                    isAutoAligning = false;
                }, 420);
            }
        };

        const scheduleAlign = () => {
            if (settleTimer !== null) window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(alignNearestPanel, 140);
        };

        const handleScrollEnd = () => {
            if (settleTimer !== null) window.clearTimeout(settleTimer);
            alignNearestPanel();
        };

        window.addEventListener("scroll", scheduleAlign, { passive: true });
        window.addEventListener("scrollend", handleScrollEnd);

        return () => {
            window.removeEventListener("scroll", scheduleAlign);
            window.removeEventListener("scrollend", handleScrollEnd);
            if (settleTimer !== null) window.clearTimeout(settleTimer);
        };
    }, [isEligible, petLoading, pets.length]);

    const recommendedBreed = isEligible
        ? (interviewResult?.recommendation || cachedMatch?.breed || pets?.[0]?.breed || "")
        : "없음";

    const totalVerdict =
        fetchedAnalysis?.content ||
        interviewResult?.total_verdict ||
        interviewResult?.verdict ||
        "";

    const panelLabels = isEligible
        ? ["결과 안내", "성향 및 추천 견종", "매칭 반려동물"]
        : ["결과 안내", "성향 및 추천 견종"];

    const scrollToPanel = (index) => {
        const page = pageRef.current;
        if (!page) return;
        const panels = Array.from(page.querySelectorAll(".match-panel"));
        const target = panels[index];
        if (!target) return;
        const top =
            index === 0 ? 0 : Math.round(window.scrollY + target.getBoundingClientRect().top - 64);
        window.scrollTo({ top, behavior: "smooth" });
    };

    return (
        <div ref={pageRef} className="match-page">
            <nav ref={progressRef} className="match-progress" aria-label="섹션 이동">
                <div className="match-progress-track" aria-hidden="true">
                    <div className="match-progress-fill" />
                </div>
                {panelLabels.map((label, idx) => {
                    const isActive = activePanelIndex === idx;
                    return (
                        <button
                            key={label}
                            type="button"
                            onClick={() => scrollToPanel(idx)}
                            aria-label={label}
                            aria-current={isActive ? "step" : undefined}
                            className={`match-progress-dot ${isActive ? "is-active" : ""}`}
                        />
                    );
                })}
            </nav>

            <section className="match-panel flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-white px-6 py-12 pr-10 sm:px-10">
                <header className="mx-auto max-w-2xl text-center">
                    <h1 className="match-reveal match-reveal-up text-[32px] font-bold text-[#FF8D1B] sm:text-4xl">
                        결과
                    </h1>
                    <p className="match-reveal match-reveal-up match-delay-1 mt-2 text-sm text-gray-500 sm:text-base">
                        나와 가장 잘 맞는 반려동물 찾기
                    </p>
                    {hasCompletedPbi && hasValidCompletedAt && remainingMs > 0 && (
                        <div className="match-reveal match-reveal-up match-delay-2 mt-5">
                            <p className="text-xs font-medium text-gray-500">
                                재검사 가능일 · {formatAvailableAt(nextAvailableTimestamp)}
                            </p>
                            <p className="mt-1.5 text-sm font-semibold text-gray-900">
                                다음 PBI 검사 가능 기간까지
                            </p>
                            <p className="mt-1 text-2xl font-bold text-[#FF8D1B]">
                                {formatRemainingTime(remainingMs)}
                            </p>
                        </div>
                    )}
                    {hasCompletedPbi && !hasValidCompletedAt && (
                        <div className="match-reveal match-reveal-up match-delay-2 mt-5">
                            <p className="text-sm font-semibold text-gray-900">
                                현재 재검사 대기 중입니다.
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                완료 기준일 정보가 없어 남은 기간을 표시할 수 없습니다.
                            </p>
                        </div>
                    )}
                </header>
            </section>

            <section className="match-panel flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-[#fff9f1] px-6 pt-20 pb-10 pr-10 sm:px-10 sm:pt-24 sm:pb-12">
                <div className="relative mx-auto w-full max-w-4xl rounded-[24px] border border-[#FFEAD5] bg-[#FFFCF8] px-6 py-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.06)] sm:px-10 sm:py-6">
                    <img
                        src={PeakingDog}
                        alt=""
                        aria-hidden="true"
                        className="match-reveal match-reveal-down pointer-events-none absolute top-0 right-8 w-28 -translate-y-[79%] select-none sm:right-14 sm:w-32"
                    />
                    <h2 className="match-reveal match-reveal-up text-xl font-bold text-[#6E3D10] sm:text-[22px]">
                        {isEligible
                            ? `${userName} 님의 성향과 잘 맞아요`
                            : `${userName} 님의 성향과 맞는 아이가 없어요`}
                    </h2>

                    <div className="match-reveal match-reveal-zoom match-delay-1 mx-auto mt-3.5 flex w-full max-w-[380px] flex-col items-center justify-center rounded-[20px] border border-[#FFEAD5] bg-white px-8 py-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FFB86C]/40 bg-[#FFF8F0]">
                            <img src={Dog} alt="" className="w-7" />
                        </div>
                        <span className="mt-2 text-xs font-medium text-[#8C5E35]">추천 견종</span>
                        <span className="mt-0.5 text-2xl font-bold text-[#FFA94D]">
                            {isEligible ? (recommendedBreed || "추천 정보 없음") : "없음"}
                        </span>
                    </div>

                    <h3 className="match-reveal match-reveal-up match-delay-2 mt-4 mb-2 text-center text-lg font-bold text-[#6E3D10] sm:text-xl">
                        {userName} 님의 특징이에요
                    </h3>

                    <div
                        data-scroll-box
                        className="match-reveal match-reveal-up match-delay-3 mx-auto min-h-36 max-h-[30svh] w-full max-w-2xl overscroll-contain overflow-y-auto rounded-[20px] border border-[#FFEAD5] bg-white p-4 text-left sm:min-h-44 sm:max-h-[34svh] sm:p-5"
                    >
                        {analysisLoading && !totalVerdict ? (
                            <p className="text-center text-sm text-gray-400">
                                성향 분석 결과를 불러오는 중입니다...
                            </p>
                        ) : totalVerdict ? (
                            <p className="text-sm leading-relaxed text-gray-700 break-keep whitespace-pre-wrap sm:text-base">
                                {totalVerdict}
                            </p>
                        ) : (
                            <p className="text-center text-sm text-gray-400">
                                저장된 성향 분석 결과가 없습니다.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {isEligible && (
                <section className="match-panel flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-white px-6 pt-28 pb-16 pr-10 sm:px-10 sm:pt-32">
                    <div className="relative mx-auto w-full max-w-4xl rounded-3xl border border-gray-200/80 bg-white px-6 py-8 shadow-[0_4px_16px_rgba(0,0,0,0.06)] sm:px-10 sm:py-10">
                        <img
                            src={PeakingCat}
                            alt=""
                            aria-hidden="true"
                            className="match-reveal match-reveal-down pointer-events-none absolute top-0 left-1/2 w-36 -translate-x-1/2 -translate-y-[79%] select-none sm:w-40"
                        />
                        <h2 className="match-reveal match-reveal-up text-center text-xl font-bold text-[#5C320A]">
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
                                {pets.map((pet, index) => (
                                    <li
                                        key={pet.id}
                                        className="match-reveal match-reveal-up"
                                        style={{ "--match-delay": `${Math.min(index, 8) * 70}ms` }}
                                    >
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
                    </div>
                </section>
            )}
        </div>
    );
};

export default Match;
