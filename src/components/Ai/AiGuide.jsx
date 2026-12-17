import React, { useEffect, useRef, useState } from "react";
import Logo from "../../assets/ui/Logo.svg";
import Arrow from "../../assets/ui/arrow.svg";
import ExitConfirmPopup from "../Popup/ExitConfirmPopup.jsx";

const AI_EXAM_NOTICES = [
    {
        value: "약 5~10분 소요",
        detail: "1단계 설문 응답을 바탕으로 잇다 AI가 맞춤형 질문을 진행하며, 몇 차례의 대화로 마무리됩니다.",
    },
    {
        value: "구체적이고 솔직한 답변",
        detail: "단답형보다는 평소 생활 패턴이나 양육 환경에 대한 생각을 편하게 들려주실수록 더 정확하게 매칭해 드려요.",
    },
    {
        value: "집중할 수 있는 환경",
        detail: "대화 도중 페이지를 벗어나거나 새로고침하면 진행 내역이 초기화될 수 있으니 여유가 있을 때 진행해 주세요.",
    },
];

const AI_CHAT_GUIDES = [
    "면접이 시작되면 잇다 AI가 설문 결과를 바탕으로 첫 번째 질문을 건네드려요.",
    "하단 입력창에 답변을 입력한 뒤 Enter 키 또는 전송 버튼을 눌러 전달해 주세요.",
    "입력하신 답변에 따라 AI가 추가 질문을 이어가며 성향과 환경을 세밀하게 파악해요.",
    "모든 대화가 완료되면 결과 확인 카드가 나타나며, 매칭 결과 페이지로 이동할 수 있습니다.",
];

const DEMO_USER_TEXT = "재택근무가 많아서 낮에도 함께 있을 수 있어요.";

const AiChatDemo = ({ isActive }) => {
    const [phase, setPhase] = useState(0);
    const [typedCount, setTypedCount] = useState(0);

    useEffect(() => {
        if (!isActive) {
            setPhase(0);
            setTypedCount(0);
            return;
        }

        if (phase === 1) {
            if (typedCount < DEMO_USER_TEXT.length) {
                const typeTimer = setTimeout(() => {
                    setTypedCount((prev) => prev + 1);
                }, 55);
                return () => clearTimeout(typeTimer);
            }
            const nextTimer = setTimeout(() => {
                setPhase(2);
            }, 350);
            return () => clearTimeout(nextTimer);
        }

        const durations = {
            0: 800,
            2: 600,
            3: 950,
            4: 2200,
        };
        const timer = setTimeout(() => {
            setPhase((prev) => {
                const next = prev === 4 ? 0 : prev + 1;
                if (next === 0 || next === 1) {
                    setTypedCount(0);
                }
                return next;
            });
        }, durations[phase] ?? 900);
        return () => clearTimeout(timer);
    }, [isActive, phase, typedCount]);

    const showUserMessage = phase >= 3;
    const showAiThinking = phase === 3;
    const showAiFollowUp = phase >= 4;
    const isTypingInInput = phase === 1 || phase === 2;
    const isClickingSend = phase === 2;
    const displayedInputText = DEMO_USER_TEXT.slice(0, typedCount);

    return (
        <div className="relative w-full max-w-md rounded-2xl border border-[#FFE7D1] bg-white p-4 sm:p-5 shadow-md overflow-hidden select-none">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                    <img src={Logo} alt="잇다 AI" className="h-4 w-auto object-contain" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-gray-900">잇다 AI</span>
                <span className="ml-auto rounded-full bg-[#FFF1E2] px-2.5 py-0.5 text-[10px] font-semibold text-[#FF8D1B]">
                    대화 진행 중
                </span>
            </div>

            <div className="flex flex-col gap-3 min-h-[190px] text-left">
                <div className="flex items-start gap-2 animate-slide-next">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                        <img src={Logo} alt="" className="h-3.5 w-auto object-contain" />
                    </div>
                    <div className="rounded-2xl bg-gray-100/90 px-3.5 py-2.5 text-xs sm:text-[13px] text-gray-800 leading-relaxed max-w-[82%]">
                        반려동물과 하루 중 함께 보낼 수 있는 시간은 어느 정도인가요?
                    </div>
                </div>

                {showUserMessage && (
                    <div className="flex justify-end animate-slide-next">
                        <div className="rounded-2xl bg-[#F58342] px-3.5 py-2.5 text-xs sm:text-[13px] text-white leading-relaxed max-w-[82%] shadow-xs">
                            {DEMO_USER_TEXT}
                        </div>
                    </div>
                )}

                {showAiThinking && (
                    <div className="flex items-start gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                            <img src={Logo} alt="" className="h-3.5 w-auto object-contain" />
                        </div>
                        <div className="rounded-2xl bg-gray-100/90 px-3.5 py-2 text-xs text-gray-500">
                            <span className="inline-flex items-center gap-1">
                                답변을 생각하고 있어요
                                <span className="animate-pulse">···</span>
                            </span>
                        </div>
                    </div>
                )}

                {showAiFollowUp && (
                    <div className="flex items-start gap-2 animate-slide-next">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-xs">
                            <img src={Logo} alt="" className="h-3.5 w-auto object-contain" />
                        </div>
                        <div className="rounded-2xl bg-gray-100/90 px-3.5 py-2.5 text-xs sm:text-[13px] text-gray-800 leading-relaxed max-w-[82%]">
                            좋아요! 산책이나 놀이 활동에 대한 선호도도 들려주시겠어요?
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-4 flex items-center rounded-2xl border border-gray-200 bg-[#FAFAFA] px-3.5 py-2 transition-colors duration-200">
                <span
                    className={`flex-1 truncate text-xs text-left ${
                        isTypingInInput ? "text-gray-800 font-medium" : "text-[#9CA3AF]"
                    }`}
                >
                    {isTypingInInput ? (
                        <>
                            {displayedInputText}
                            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] align-middle bg-[#F58342] animate-pulse" />
                        </>
                    ) : (
                        "잇다 AI와 검사를 진행하세요"
                    )}
                </span>
                <div
                    className={`relative ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-150 ${
                        isTypingInInput && typedCount > 0 ? "bg-[#F58342]" : "bg-[#D1D5DB]"
                    } ${isClickingSend ? "scale-90" : "scale-100"}`}
                >
                    {isClickingSend && (
                        <span className="absolute inset-0 rounded-full bg-[#FF8D1B]/40 animate-ping" />
                    )}
                    <img src={Arrow} alt="" className="rotate-90 w-3.5 h-3.5" />
                </div>
            </div>
        </div>
    );
};

const AiGuide = ({ onStart, onNavigateMain }) => {
    const containerRef = useRef(null);
    const firstSectionRef = useRef(null);
    const secondSectionRef = useRef(null);
    const isSnappingRef = useRef(false);
    const [activeSection, setActiveSection] = useState(0);
    const [secondVisible, setSecondVisible] = useState(false);
    const [showExitPopup, setShowExitPopup] = useState(false);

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
                        STEP 01 · AI 면접 안내
                    </span>
                    <h1 className="mt-3 text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight leading-snug">
                        AI 대화 면접 시작 전 유의사항
                    </h1>
                    <p className="mt-3 text-sm sm:text-[17px] text-[#4B5563]">
                        더 정확한 반려동물 매칭을 위해 아래 AI 면접 안내를 먼저 확인해 주세요.
                    </p>

                    <div className="mt-8 grid gap-4 text-left">
                        {AI_EXAM_NOTICES.map((notice, index) => (
                            <div
                                key={notice.value}
                                className="rounded-2xl border border-[#FFE7D1] bg-white/90 p-5 sm:p-6 shadow-xs flex items-start gap-4"
                            >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1E2] text-xs font-bold text-[#FF8D1B] mt-0.5">
                                    {index + 1}
                                </span>
                                <div>
                                    <span className="text-base font-bold text-[#1A1A1A]">
                                        {notice.value}
                                    </span>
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
                        <span>아래로 스크롤하여 진행 방법 확인하기</span>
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
                        STEP 02 · AI 면접 진행 방법
                    </span>
                    <h2 className="mt-3 text-2xl sm:text-[32px] font-bold text-black tracking-tight text-center">
                        AI 면접은 이렇게 진행돼요
                    </h2>
                    <p className="mt-3 text-sm sm:text-[17px] text-[#4B5563] text-center">
                        잇다 AI의 질문에 맞춰 편하게 대화를 이어가 주세요.
                    </p>

                    <div className="mt-10 w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <ul className="rounded-2xl border border-[#FFE7D1] bg-white/90 p-6 sm:p-7 shadow-xs space-y-4 text-left">
                            {AI_CHAT_GUIDES.map((text, index) => (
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
                            <AiChatDemo isActive={secondVisible} />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onStart}
                        className="mt-12 w-56 h-13 bg-[#FF8D1B] hover:bg-[#FF9F13] active:bg-[#EA7D12] text-white text-base sm:text-[17px] font-medium rounded-[10px] cursor-pointer shadow-xs transition-all duration-150 flex items-center justify-center"
                    >
                        AI 면접 시작하기
                    </button>
                    {onNavigateMain && (
                        <span
                            onClick={() => setShowExitPopup(true)}
                            className="text-[#909090] hover:cursor-pointer hover:underline hover:text-[#FF8D1B] active:text-[#FF9F13] mt-3 duration-400"
                        >
                            다음에 하기
                        </span>
                    )}
                </div>
            </section>
            {showExitPopup && (
                <ExitConfirmPopup
                    onCancel={() => setShowExitPopup(false)}
                    onConfirm={() => {
                        setShowExitPopup(false);
                        onNavigateMain();
                    }}
                />
            )}
        </div>
    );
};

export default AiGuide;
