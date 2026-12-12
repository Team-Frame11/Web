import React, { useEffect, useRef, useState } from "react";
import surveyData from "../../data/surveyQuestions.js";

const EXAM_NOTICES = [
    {
        value: "약 5~10분",
        detail: `1단계 성향·환경 설문(${surveyData.length}문항)과 2단계 AI 대화 면접으로 구성되어 있습니다.`,
    },
    {
        value: "집중할 수 있는 공간",
        detail: "중간에 페이지를 벗어나면 진행 내역이 초기화될 수 있으니 여유가 있을 때 진행해 주세요.",
    },
    {
        value: "솔직한 응답 권장",
        detail: "정답이 있는 시험이 아니므로 현재 생활 패턴과 생각에 가장 가까운 항목을 선택해 주세요.",
    },
];

const SURVEY_GUIDES = [
    "각 문항의 보기 중 현재 나에게 가장 가까운 항목을 선택해 주세요.",
    "응답을 선택하면 상단 진행 바가 채워지며, '다음으로' 버튼으로 넘어갈 수 있습니다.",
    "상단 진행 바나 '이전으로' 버튼을 누르면 언제든 이전 문항을 수정할 수 있습니다.",
    "모든 문항에 응답하면 하단에 '제출하기' 버튼이 나타납니다.",
];

const DEMO_QUESTIONS = [
    {
        id: 1,
        question: "Q1. 평소 규칙적인 생활을 하는 편인가요?",
        options: ["전혀 그렇지 않다", "보통이다", "그렇다", "매우 그렇다"],
        targetIndex: 2,
    },
    {
        id: 2,
        question: "Q2. 반려동물과 산책할 시간이 충분한가요?",
        options: ["전혀 그렇지 않다", "보통이다", "그렇다", "매우 그렇다"],
        targetIndex: 3,
    },
];

const SurveyMouseDemo = ({ isActive }) => {
    const [phase, setPhase] = useState(0);

    useEffect(() => {
        if (!isActive) return;
        const durations = [700, 700, 800, 700, 900, 1200];
        const timer = setTimeout(() => {
            setPhase((prev) => (prev + 1) % 6);
        }, durations[phase]);
        return () => clearTimeout(timer);
    }, [isActive, phase]);

    const questionIndex = phase >= 4 ? 1 : 0;
    const currentDemo = DEMO_QUESTIONS[questionIndex];
    const isOptionSelected = phase >= 2 && phase <= 3;
    const filledSegments = phase >= 2 ? 1 : 0;
    const isPrevEnabled = questionIndex > 0;
    const isNextEnabled = isOptionSelected;
    const isClicking = phase === 2 || phase === 4;

    const cursorPositionClass =
        phase === 0
            ? "top-[78%] left-[78%]"
            : phase === 1 || phase === 2
              ? "top-[55%] left-[56%]"
              : "top-[84%] left-[76%]";

    return (
        <div className="relative w-full max-w-md rounded-2xl border border-[#FFE7D1] bg-white p-5 sm:p-6 shadow-md overflow-hidden select-none">
            <div className="flex items-center gap-1.5 mb-5">
                {[0, 1, 2, 3, 4].map((idx) => (
                    <div
                        key={idx}
                        className="h-1.5 flex-1 rounded-full bg-[#E5E7EB] overflow-hidden"
                    >
                        <div
                            className={`h-full bg-linear-to-r from-[#FFCA77] to-[#FF8D1B] transition-[width] duration-400 ease-out ${
                                idx < filledSegments ? "w-full" : "w-0"
                            }`}
                        />
                    </div>
                ))}
                <span className="ml-1 text-[11px] font-medium text-[#9CA3AF]">
                    {filledSegments}/4
                </span>
            </div>

            <div key={currentDemo.id} className="animate-slide-next">
                <p className="text-sm sm:text-base font-bold text-[#1A1A1A] mb-3.5 text-left">
                    {currentDemo.question}
                </p>

                <div className="space-y-2">
                    {currentDemo.options.map((opt, idx) => {
                        const selected = isOptionSelected && idx === currentDemo.targetIndex;
                        return (
                            <div
                                key={opt}
                                className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2 text-xs sm:text-sm transition-all duration-200 ${
                                    selected
                                        ? "border-[#FF8D1B] bg-[#FFF4E8] text-[#FF8D1B] font-semibold"
                                        : "border-[#E5E7EB] bg-[#FAFAFA] text-[#4B5563]"
                                }`}
                            >
                                <span
                                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border bg-white transition-colors ${
                                        selected
                                            ? "border-[#FF8D1B]"
                                            : "border-[#D1D5DB]"
                                    }`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full bg-[#FF8D1B] transition-transform duration-150 ${
                                            selected ? "scale-100" : "scale-0"
                                        }`}
                                    />
                                </span>
                                <span>{opt}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 하단 미니 버튼 */}
            <div className="mt-4 flex justify-between items-center">
                <div
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-colors duration-200 ${
                        isPrevEnabled ? "bg-[#FF8D1B]" : "bg-[#CDCDCD]"
                    }`}
                >
                    이전으로
                </div>
                <div
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-all duration-200 ${
                        isNextEnabled
                            ? phase === 4
                                ? "bg-[#F17E0E] scale-95"
                                : "bg-[#FF8D1B]"
                            : "bg-[#CDCDCD]"
                    }`}
                >
                    다음으로 →
                </div>
            </div>

            {/* 마우스 커서 애니메이션 */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 transition-all duration-500 ease-in-out ${cursorPositionClass}`}
            >
                <div
                    className={`relative transition-transform duration-150 ${
                        isClicking ? "scale-75" : "scale-100"
                    }`}
                >
                    {isClicking && (
                        <span className="absolute -top-2 -left-2 h-8 w-8 rounded-full bg-[#FF8D1B]/30 animate-ping" />
                    )}
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="drop-shadow-md"
                    >
                        <path
                            d="M5 3L19 12L12 13.5L9 20L5 3Z"
                            fill="#1F2937"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
};

const SurveyGuide = ({ onStart,onNavigateMain }) => {
    const containerRef = useRef(null);
    const firstSectionRef = useRef(null);
    const secondSectionRef = useRef(null);
    const isSnappingRef = useRef(false);
    const [activeSection, setActiveSection] = useState(0);
    const [secondVisible, setSecondVisible] = useState(false);

    useEffect(() => {
        const container = containerRef.current;
        const target = secondSectionRef.current;
        if (!container || !target) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSecondVisible(true);
                    setActiveSection(1);
                } else {
                    setActiveSection(0);
                }
            },
            { root: container, threshold: 0.35 }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, []);

    const scrollToSection = (sectionIndex) => {
        const target =
            sectionIndex === 0 ? firstSectionRef.current : secondSectionRef.current;
        if (!target) return;

        isSnappingRef.current = true;
        setActiveSection(sectionIndex);
        if (sectionIndex === 1) {
            setSecondVisible(true);
        }
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        setTimeout(() => {
            isSnappingRef.current = false;
        }, 650);
    };

    const handleWheel = (event) => {
        if (Math.abs(event.deltaY) < 8) return;

        const container = containerRef.current;
        if (!container) return;

        if (isSnappingRef.current) {
            return;
        }

        if (event.deltaY > 0 && activeSection === 0) {
            scrollToSection(1);
        } else if (event.deltaY < 0 && activeSection === 1) {
            const secondTop = secondSectionRef.current?.offsetTop ?? 0;
            if (container.scrollTop <= secondTop + 10) {
                event.preventDefault();
                scrollToSection(0);
            }
        }
    };

    return (
        <div
            ref={containerRef}
            onWheel={handleWheel}
            className="h-screen w-full overflow-y-auto snap-y snap-mandatory scroll-smooth select-none bg-[radial-gradient(ellipse_120%_100%_at_80%_85%,#FEE0C8_0%,#FFF8F2_40%,#FFFFFF_80%)]"
        >
            <section
                ref={firstSectionRef}
                className="min-h-screen w-full snap-start flex flex-col items-center justify-center px-4 py-14 animate-welcome-blur"
            >
                <div className="w-full max-w-2xl text-center">
                    <span className="inline-block rounded-full bg-[#FFF1E2] px-3.5 py-1 text-xs font-semibold text-[#FF8D1B]">
                        STEP 01 · 검사 안내
                    </span>
                    <h1 className="mt-3 text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight leading-snug">
                        PBI 검사 시작 전 유의사항
                    </h1>
                    <p className="mt-3 text-sm sm:text-[17px] text-[#4B5563]">
                        정확한 반려동물 매칭을 위해 아래 검사 안내를 먼저 확인해 주세요.
                    </p>

                    <div className="mt-8 grid gap-4 text-left">
                        {EXAM_NOTICES.map((notice, index) => (
                            <div
                                key={notice.label || notice.value}
                                className="rounded-2xl border border-[#FFE7D1] bg-white/90 p-5 sm:p-6 shadow-xs flex items-start gap-4"
                            >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1E2] text-xs font-bold text-[#FF8D1B] mt-0.5">
                                    {index + 1}
                                </span>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {notice.label && (
                                            <span className="text-xs font-semibold text-[#FF8D1B]">
                                                {notice.label}
                                            </span>
                                        )}
                                        <span className="text-base font-bold text-[#1A1A1A]">
                                            {notice.value}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                                        {notice.detail}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => scrollToSection(1)}
                        className="mt-10 inline-flex flex-col items-center gap-1.5 text-xs sm:text-sm font-medium text-[#FF8D1B] cursor-pointer hover:opacity-80 transition-opacity"
                    >
                        <span>아래로 스크롤하여 설문 방법 확인하기</span>
                        <span className="text-lg animate-bounce">↓</span>
                    </button>
                </div>
            </section>

            <section
                ref={secondSectionRef}
                className={`min-h-screen w-full snap-start flex flex-col items-center justify-center px-4 py-14 transition-all duration-700 ease-out ${
                    secondVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
            >
                <div className="w-full max-w-4xl flex flex-col items-center">
                    <span className="inline-block rounded-full bg-[#FFF1E2] px-3.5 py-1 text-xs font-semibold text-[#FF8D1B]">
                        STEP 02 · 설문 진행 방법
                    </span>
                    <h2 className="mt-3 text-2xl sm:text-[32px] font-bold text-black tracking-tight text-center">
                        설문 조사는 이렇게 진행돼요
                    </h2>
                    <p className="mt-3 text-sm sm:text-[17px] text-[#4B5563] text-center">
                        문항을 클릭하고 다음으로 넘기며 편하게 응답해 주세요.
                    </p>

                    <div className="mt-10 w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <ul className="rounded-2xl border border-[#FFE7D1] bg-white/90 p-6 sm:p-7 shadow-xs space-y-4 text-left">
                            {SURVEY_GUIDES.map((text, index) => (
                                <li key={text} className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF1E2] text-xs font-bold text-[#FF8D1B] mt-0.5">
                                        {index + 1}
                                    </span>
                                    <p className="text-sm sm:text-[15px] text-[#374151] leading-relaxed">
                                        {text}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <div className="flex justify-center">
                            <SurveyMouseDemo isActive={secondVisible} />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onStart}
                        className="mt-12 w-56 h-13 bg-[#FF8D1B] hover:bg-[#FF9F13] active:bg-[#EA7D12] text-white text-base sm:text-[17px] font-medium rounded-[10px] cursor-pointer shadow-xs transition-all duration-150 flex items-center justify-center"
                    >
                        설문 시작하기
                    </button>
                    <span onClick={onNavigateMain} className={"text-[#909090] hover:cursor-pointer hover:underline hover:text-[#FF8D1B] active:text-[#FF9F13] mt-3 duration-400"}>다음에 하기</span>
                </div>
            </section>
        </div>
    );
};

export default SurveyGuide;
