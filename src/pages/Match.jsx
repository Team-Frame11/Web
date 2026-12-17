import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage.jsx";
import useFetch from "../hooks/useFetch.js";
import MatchApi from "../api/matchApi.js";
import Dog from "../assets/ui/dog.svg";
import PeakingDog from "../assets/peaking_dog.png";
import PeakingCat from "../assets/peaking_cat.png";
import GroomingCat from "../assets/grooming_cat.png";
import HandUpDog from "../assets/handUp_dog.png";
import SleepPets from "../assets/sleep.png";
import { getSavedInterviewResult } from "../api/aiApi.js";
import { petSummary } from "../utils/formatPet.js";
import { useAuth } from "../auth/AuthContext.jsx";
import "./Match.css";

const RETRY_COOLDOWN_MS = 720 * 60 * 60 * 1000;

function clamp(min, max, value) {
    return Math.min(max, Math.max(min, value));
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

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
    return `${year}년 ${month}월 ${day}일`;
}

function TrapezoidCard({ children, className = "", points = "110,3 890,3 997,317 3,317" }) {
    return (
        <div className={`relative ${className}`}>
            <svg
                viewBox="0 0 1000 320"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_6px_20px_rgba(255,141,27,0.08)]"
            >
                <polygon
                    points={points}
                    fill="#ffffff"
                    stroke="#FF8D1B"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
            <div className="relative z-10">{children}</div>
        </div>
    );
}

const Match = ({ header, footer }) => {
    const location = useLocation();
    const { user, hasCompletedPbi, lastCompletedAt, refreshRecommendationStatus } = useAuth();
    const userName = user?.name || "사용자";
    const [now, setNow] = useState(() => Date.now());
    const [activePanelIndex, setActivePanelIndex] = useState(0);
    const [chromeVisible, setChromeVisible] = useState(false);

    const pageRef = useRef(null);
    const journeyRef = useRef(null);
    const stageRef = useRef(null);
    const progressRef = useRef(null);
    const hintRef = useRef(null);
    const stage0Ref = useRef(null);
    const stage1Ref = useRef(null);
    const stage2Ref = useRef(null);
    const stage3Ref = useRef(null);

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

    const pets = Array.isArray(fetchedPets) ? fetchedPets : [];
    const hasMatchData =
        isEligible &&
        (Boolean(interviewResult?.recommendation || cachedMatch?.breed) ||
            (!petLoading && pets.length > 0));

    const { data: fetchedAnalysis, loading: analysisLoading } = useFetch(async () => {
        const targetUserId = user?.userId ?? interviewResult?.userId ?? interviewResult?.user_id;
        if (!targetUserId || !hasMatchData) return null;
        try {
            return await MatchApi.getUserAnalysis(targetUserId);
        } catch (e) {
            console.warn("AI 분석 결과 조회 건너뜀 또는 실패:", e?.message);
            return null;
        }
    }, [user?.userId, hasMatchData]);

    useEffect(() => {
        const page = pageRef.current;
        const journey = journeyRef.current;
        const stage = stageRef.current;
        const bar = progressRef.current;
        if (!page || !journey || !stage || !bar) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

        const applyLayerStyle = (el, { opacity, scale, ySvh, blurPx }) => {
            if (!el) return;
            el.style.opacity = String(opacity);
            el.style.transform = `translate3d(0, ${ySvh}svh, 0) scale(${scale})`;
            el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : "none";
            el.style.pointerEvents = opacity > 0.15 ? "auto" : "none";
        };

        let frame = null;

        function updateAll() {
            frame = null;

            const journeyDistance = Math.max(1, journey.offsetHeight - stage.offsetHeight);
            const p = reduceMotion
                ? 1
                : clamp(0, 1, -journey.getBoundingClientRect().top / journeyDistance);

            setChromeVisible(p >= 0.78 || window.scrollY >= journeyDistance - 8);

            if (hintRef.current) {
                hintRef.current.style.opacity = String(clamp(0, 1, 1 - p / 0.06));
            }

            if (reduceMotion) {
                applyLayerStyle(stage0Ref.current, { opacity: 0, scale: 0.5, ySvh: -30, blurPx: 0 });
                applyLayerStyle(stage1Ref.current, { opacity: 0, scale: 0.5, ySvh: -30, blurPx: 0 });
                applyLayerStyle(stage2Ref.current, { opacity: 0, scale: 0.5, ySvh: -30, blurPx: 0 });
                applyLayerStyle(stage3Ref.current, { opacity: 1, scale: 1, ySvh: 0, blurPx: 0 });
            } else {
                // Stage 0: PBI 검사 (클로즈업에서 출발 -> 길을 따라 상단 소실점(-50svh)까지 작아지며 사라짐)
                const t0 = clamp(0, 1, p / 0.34);
                const z0 = 12 * Math.pow(t0, 1.35);
                const persp0 = 1 / (1 + z0);
                const opacity0 = t0 < 0.88 ? 1 : clamp(0, 1, 1 - (t0 - 0.88) / 0.12);
                applyLayerStyle(stage0Ref.current, {
                    opacity: opacity0,
                    scale: 1.06 * persp0,
                    ySvh: 4 * persp0 - 50 * (1 - persp0),
                    blurPx: 0,
                });

                // Stage 1: 1차 사용자의 성향 조사
                const enter1 = easeOutCubic(clamp(0, 1, (p - 0.16) / 0.16));
                const exit1 = clamp(0, 1, (p - 0.38) / 0.28);
                const z1 = 12 * Math.pow(exit1, 1.35);
                const persp1 = 1 / (1 + z1);
                const opacity1 =
                    p < 0.16
                        ? 0
                        : p <= 0.38
                        ? clamp(0, 1, enter1 * 2.2)
                        : exit1 < 0.88
                        ? 1
                        : clamp(0, 1, 1 - (exit1 - 0.88) / 0.12);
                applyLayerStyle(stage1Ref.current, {
                    opacity: opacity1,
                    scale: (1 + 0.22 * (1 - enter1)) * persp1,
                    ySvh: 34 * (1 - enter1) - 50 * (1 - persp1),
                    blurPx: 0,
                });

                // Stage 2: 2차 AI 대화
                const enter2 = easeOutCubic(clamp(0, 1, (p - 0.46) / 0.16));
                const exit2 = clamp(0, 1, (p - 0.68) / 0.24);
                const z2 = 12 * Math.pow(exit2, 1.35);
                const persp2 = 1 / (1 + z2);
                const opacity2 =
                    p < 0.46
                        ? 0
                        : p <= 0.68
                        ? clamp(0, 1, enter2 * 2.2)
                        : exit2 < 0.88
                        ? 1
                        : clamp(0, 1, 1 - (exit2 - 0.88) / 0.12);
                applyLayerStyle(stage2Ref.current, {
                    opacity: opacity2,
                    scale: (1 + 0.22 * (1 - enter2)) * persp2,
                    ySvh: 34 * (1 - enter2) - 50 * (1 - persp2),
                    blurPx: 0,
                });

                // Stage 3: 결과 (정착)
                const enter3 = easeOutCubic(clamp(0, 1, (p - 0.76) / 0.14));
                applyLayerStyle(stage3Ref.current, {
                    opacity: p < 0.76 ? 0 : clamp(0, 1, enter3 * 2.2),
                    scale: 1 + 0.18 * (1 - enter3),
                    ySvh: 28 * (1 - enter3),
                    blurPx: 0,
                });
            }

            // Sidebar progress & active dot (aligned 1:1 with 결과 -> 성향/견종 -> 매칭 동물)
            const panels = Array.from(page.querySelectorAll(".match-panel"));
            const points = [
                journeyDistance,
                ...panels.slice(1).map((panel) => Math.round(window.scrollY + panel.getBoundingClientRect().top - 64)),
            ];

            let nextActive = 0;
            if (points.length > 1 && window.scrollY >= points[points.length - 1]) {
                nextActive = points.length - 1;
            } else {
                let bestDist = Infinity;
                points.forEach((pt, idx) => {
                    const dist = Math.abs(window.scrollY - pt);
                    if (dist < bestDist) {
                        bestDist = dist;
                        nextActive = idx;
                    }
                });
            }
            setActivePanelIndex(nextActive);

            let barProgress = 0;
            if (points.length > 1) {
                const currentScroll = window.scrollY;
                if (currentScroll <= points[0]) {
                    barProgress = 0;
                } else if (currentScroll >= points[points.length - 1]) {
                    barProgress = 1;
                } else {
                    for (let i = 0; i < points.length - 1; i += 1) {
                        if (currentScroll >= points[i] && currentScroll <= points[i + 1]) {
                            const segLen = Math.max(1, points[i + 1] - points[i]);
                            const segRatio = clamp(0, 1, (currentScroll - points[i]) / segLen);
                            barProgress = (i + segRatio) / (points.length - 1);
                            break;
                        }
                    }
                }
            }
            bar.style.setProperty("--match-progress", String(barProgress));
        }

        function scheduleUpdate() {
            if (frame === null) frame = window.requestAnimationFrame(updateAll);
        }

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        updateAll();

        return () => {
            observer.disconnect();
            page.classList.remove("match-reveals-ready");
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, [isEligible, petLoading, pets.length]);

    useEffect(() => {
        const page = pageRef.current;
        const journey = journeyRef.current;
        const stage = stageRef.current;
        if (!page || !journey || !stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        let settleTimer = null;
        let isAutoAligning = false;

        const alignNearestPanel = () => {
            if (isAutoAligning) return;
            const journeyEndY = Math.max(0, journey.offsetHeight - stage.offsetHeight);
            const currentY = window.scrollY;

            // 여정 구간(PBI검사 -> 1차 -> 2차 -> 결과) 안에서는 끊김 없이 자유롭게 스크롤
            if (currentY < journeyEndY - 24) return;

            const panels = Array.from(page.querySelectorAll(".match-panel"));
            const viewportHeight = window.innerHeight;
            const maxScrollY = Math.max(0, document.documentElement.scrollHeight - viewportHeight);

            const snapPoints = [journeyEndY];
            for (let i = 1; i < panels.length; i += 1) {
                const panel = panels[i];
                const startY = Math.round(currentY + panel.getBoundingClientRect().top - 64);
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
        ? ["결과", "성향 및 추천 견종", "매칭 반려동물"]
        : ["결과", "성향 및 추천 견종"];

    const scrollToPanel = (index) => {
        const page = pageRef.current;
        const journey = journeyRef.current;
        const stage = stageRef.current;
        if (!page || !journey || !stage) return;

        if (index === 0) {
            const journeyEndY = Math.max(0, journey.offsetHeight - stage.offsetHeight);
            window.scrollTo({ top: journeyEndY, behavior: "smooth" });
            return;
        }

        const panels = Array.from(page.querySelectorAll(".match-panel"));
        const target = panels[index];
        if (!target) return;
        const top = Math.round(window.scrollY + target.getBoundingClientRect().top - 64);
        window.scrollTo({ top, behavior: "smooth" });
    };

    return (
        <div ref={pageRef} className="match-page">
            <div className={`match-header ${chromeVisible ? "is-visible" : ""}`} inert={!chromeVisible}>
                {header}
            </div>

            <nav
                ref={progressRef}
                className={`match-progress ${chromeVisible ? "is-visible" : ""}`}
                aria-label="섹션 이동"
            >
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

            {/* 여정 섹션: PBI검사 -> 1차 -> 2차 -> 결과 */}
            <section ref={journeyRef} className="match-panel relative h-[520svh] bg-white">
                <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden bg-white">
                    {/* 원근감 있는 길 배경 */}
                    <div className="match-road pointer-events-none absolute inset-0" aria-hidden="true" />
                    <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent"
                        aria-hidden="true"
                    />

                    {/* Stage 0: PBI 검사 */}
                    <div
                        ref={stage0Ref}
                        className="match-stage-layer absolute inset-0 flex flex-col items-center justify-center px-4"
                    >
                        <div className="relative mt-28 w-full max-w-4xl sm:mt-32">
                            <img
                                src={PeakingDog}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 left-1/2 z-20 w-64 -translate-x-1/2 -translate-y-[79%] select-none sm:w-96"
                            />
                            <TrapezoidCard className="px-10 py-10 text-center sm:px-20 sm:py-14">
                                <h1 className="text-4xl font-extrabold tracking-tight text-[#FF8D1B] sm:text-6xl">
                                    PBI검사
                                </h1>
                                <p className="mt-3 text-base font-medium text-gray-600 sm:text-xl">
                                    나와 가장 잘 맞는 반려동물 찾기
                                </p>
                            </TrapezoidCard>
                        </div>
                    </div>

                    {/* Stage 1: 1차 사용자의 성향 조사 */}
                    <div
                        ref={stage1Ref}
                        className="match-stage-layer absolute inset-0 flex items-center justify-center px-4"
                    >
                        <div className="relative flex w-full max-w-4xl items-center justify-center">
                            <img
                                src={GroomingCat}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none hidden w-48 -mr-6 select-none md:block lg:w-64"
                            />
                            <TrapezoidCard
                                className="w-full max-w-md px-8 py-9 text-center sm:max-w-lg sm:px-14 sm:py-12"
                                points="145,3 855,3 997,317 3,317"
                            >
                                <span className="block text-2xl font-extrabold text-[#FF8D1B] sm:text-3xl">
                                    1차
                                </span>
                                <h2 className="mt-2 text-lg font-bold text-[#FF8D1B] sm:text-xl">
                                    사용자의 성향 조사
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
                                    21문항을 통해 사용자 님의 특징을
                                    <br />
                                    조사했어요
                                </p>
                            </TrapezoidCard>
                        </div>
                    </div>

                    {/* Stage 2: 2차 AI 대화 */}
                    <div
                        ref={stage2Ref}
                        className="match-stage-layer absolute inset-0 flex items-center justify-center px-4"
                    >
                        <div className="relative flex w-full max-w-4xl items-center justify-center">
                            <TrapezoidCard
                                className="w-full max-w-md px-8 py-9 text-center sm:max-w-lg sm:px-14 sm:py-12"
                                points="145,3 855,3 997,317 3,317"
                            >
                                <span className="block text-2xl font-extrabold text-[#FF8D1B] sm:text-3xl">
                                    2차
                                </span>
                                <h2 className="mt-2 text-lg font-bold text-[#FF8D1B] sm:text-xl">
                                    AI 대화
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
                                    잇다 AI와의 대화를 통해 입양 적합성과
                                    <br />
                                    성향을 파악했어요
                                </p>
                            </TrapezoidCard>
                            <img
                                src={HandUpDog}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none hidden w-48 -ml-6 select-none md:block lg:w-64"
                            />
                        </div>
                    </div>

                    {/* Stage 3: 결과 */}
                    <div
                        ref={stage3Ref}
                        className="match-stage-layer absolute inset-0 flex flex-col items-center justify-center px-4 pt-14"
                    >
                        <TrapezoidCard
                            className="w-full max-w-lg px-8 py-7 text-center sm:max-w-xl sm:px-14 sm:py-8"
                            points="145,3 855,3 997,317 3,317"
                        >
                            <h2 className="text-3xl font-extrabold text-[#FF8D1B] sm:text-4xl">
                                결과
                            </h2>
                            {hasCompletedPbi && hasValidCompletedAt && remainingMs > 0 ? (
                                <>
                                    <p className="mt-3 text-sm font-semibold text-gray-900 sm:text-base">
                                        다음 PBI 검사 가능 기간까지
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-[#FF8D1B] sm:text-3xl">
                                        {formatRemainingTime(remainingMs)}
                                    </p>
                                    <p className="mt-2.5 text-xs text-gray-600 sm:text-sm">
                                        앞선 모든 내용을 기반으로 매칭을 완료했어요!
                                    </p>
                                    <p className="mt-1.5 text-xs font-medium text-gray-400">
                                        재검사 가능일 - {formatAvailableAt(nextAvailableTimestamp)}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="mt-3 text-sm font-semibold text-gray-900 sm:text-base">
                                        앞선 모든 내용을 기반으로 매칭을 완료했어요!
                                    </p>
                                    {hasCompletedPbi && (
                                        <p className="mt-1.5 text-xs text-gray-500">
                                            현재 재검사 대기 중입니다.
                                        </p>
                                    )}
                                </>
                            )}
                        </TrapezoidCard>
                        <img
                            src={SleepPets}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none -mt-3 w-72 select-none sm:w-[26rem]"
                        />
                    </div>

                    <p
                        ref={hintRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-7 z-30 mx-auto w-fit rounded-full bg-black/60 px-4 py-1.5 text-xs text-white sm:text-sm"
                    >
                        아래로 스크롤 하세요 ↓
                    </p>
                </div>
            </section>

            {/* Panel 2: 성향 및 추천 견종 */}
            <section className="match-panel flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-[#FFF2E3] px-6 pt-20 pb-10 pr-10 sm:px-10 sm:pt-24 sm:pb-12">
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

            {/* Panel 3: 매칭 반려동물 */}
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

            {footer}
        </div>
    );
};

export default Match;
