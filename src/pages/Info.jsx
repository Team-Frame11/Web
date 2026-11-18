import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import InfoShelterCarousel from "../components/InfoShelterCarousel";
import Logo from "../assets/ui/Logo.svg";
import matchingLaptops from "../assets/info-matching-laptops.png";
import enclosurePhoto from "../assets/info-dogs-enclosure.png";
import kennelPhoto from "../assets/info-dogs-kennel.png";
import reunionVideo from "../assets/info-dog-reunion.mp4";
import "./Info.css";

export default function Info({ header, footer }) {
    const navigate = useNavigate();
    const { isLoggedIn, isAuthLoading } = useAuth();
    const loginDialogRef = useRef(null);
    const pageRef = useRef(null);
    const progressRef = useRef(null);
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const closingRef = useRef(null);
    const headerRef = useRef(null);
    const hintRef = useRef(null);
    const openingBrandRef = useRef(null);
    const videoRef = useRef(null);
    const [reduceMotion, setReduceMotion] = useState(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );

    useEffect(() => {
        const page = pageRef.current;
        const bar = progressRef.current;
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                entry.target.classList.toggle("info-panel-visible", entry.intersectionRatio >= 0.2);
            }
        }, { threshold: 0.2 });
        page.querySelectorAll(".info-panel").forEach((panel) => observer.observe(panel));
        page.classList.add("info-reveals-ready");

        let frame = null;
        function updateProgress() {
            frame = null;
            const distance = Math.max(1, page.offsetHeight - window.innerHeight);
            const progress = Math.min(1, Math.max(0, -page.getBoundingClientRect().top / distance));
            bar.style.setProperty("--info-progress", String(progress));
        }

        function scheduleProgress() {
            if (frame === null) frame = window.requestAnimationFrame(updateProgress);
        }

        window.addEventListener("scroll", scheduleProgress, { passive: true });
        window.addEventListener("resize", scheduleProgress);
        updateProgress();

        return () => {
            observer.disconnect();
            page.classList.remove("info-reveals-ready");
            window.removeEventListener("scroll", scheduleProgress);
            window.removeEventListener("resize", scheduleProgress);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, []);

    useEffect(() => {
        const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReduceMotion(preference.matches);
        preference.addEventListener("change", update);
        return () => preference.removeEventListener("change", update);
    }, []);

    useEffect(() => {
        const section = sectionRef.current;
        const stage = stageRef.current;
        const closing = closingRef.current;
        const siteHeader = headerRef.current;
        const hint = hintRef.current;
        const openingBrand = openingBrandRef.current;
        const video = videoRef.current;
        if (reduceMotion) {
            closing.style.removeProperty("opacity");
            closing.removeAttribute("inert");
            siteHeader.style.removeProperty("opacity");
            siteHeader.removeAttribute("inert");
            openingBrand.style.removeProperty("opacity");
            return;
        }

        video.pause();
        let frame = null;

        function update() {
            frame = null;
            const distance = section.offsetHeight - stage.offsetHeight;
            const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, distance)));
            const openingOpacity = Math.max(0, 1 - progress / 0.18);
            const closingOpacity = Math.min(1, Math.max(0, (progress - 0.84) / 0.12));
            closing.style.opacity = String(closingOpacity);
            closing.toggleAttribute("inert", closingOpacity === 0);
            hint.style.opacity = String(Math.max(0, 1 - progress / 0.05));
            siteHeader.style.opacity = String(openingOpacity);
            openingBrand.style.opacity = String(openingOpacity);
            siteHeader.toggleAttribute("inert", openingOpacity === 0);

            if (Number.isFinite(video.duration) && video.duration > 0) {
                const time = Math.min(video.duration - 0.02, (progress / 0.84) * video.duration);
                video.currentTime = Math.max(0, time);
            }
        }

        function scheduleUpdate() {
            if (frame === null) frame = window.requestAnimationFrame(update);
        }

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        video.addEventListener("loadedmetadata", scheduleUpdate);
        scheduleUpdate();

        return () => {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            video.removeEventListener("loadedmetadata", scheduleUpdate);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, [reduceMotion]);

    return (
        <div ref={pageRef} className="info-page">
            <div ref={progressRef} className="info-progress" aria-hidden="true" />
            <section ref={sectionRef} aria-labelledby="info-title" className="info-video-section relative bg-[#fff9f1] motion-safe:h-[240svh]">
                <div ref={stageRef} className="relative flex flex-col overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
                    <div ref={headerRef} className="z-20 motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-0">
                        {header}
                    </div>
                    <video
                        ref={videoRef}
                        src={reunionVideo}
                        aria-label="해변에서 사람에게 달려가는 강아지"
                        className="block w-full object-cover motion-safe:h-full"
                        muted
                        playsInline
                        preload="auto"
                        controls={reduceMotion}
                    />
                    <div ref={openingBrandRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 motion-reduce:hidden">
                        <img src={Logo} alt="" className="w-28 drop-shadow-md sm:w-44" />
                        <span className="text-3xl font-bold text-[#FF8D1B] drop-shadow-md sm:text-5xl">잇다</span>
                        <span className="px-4 text-center text-base font-medium text-white drop-shadow-md sm:text-xl">AI 반려동물 매칭 서비스</span>
                    </div>
                    <p ref={hintRef} aria-hidden="true" className="info-scroll-hint pointer-events-none absolute inset-x-0 bottom-8 z-10 mx-auto w-fit rounded-full bg-black/65 px-4 py-2 text-sm text-white motion-reduce:hidden">
                        아래로 내리기 ↓
                    </p>
                    <div ref={closingRef} inert={!reduceMotion} className="z-10 flex flex-col items-center justify-center gap-3 bg-[#fff9f1] px-6 py-6 text-center motion-safe:absolute motion-safe:inset-0 motion-safe:opacity-0">
                        <img src={Logo} alt="" className="w-24 sm:w-36" />
                        <p className="text-2xl font-bold text-[#FF8D1B]">잇다</p>
                        <h1 id="info-title" className="text-xl font-bold text-gray-900 sm:text-4xl">
                            모든 반려동물을 따뜻한 품으로
                        </h1>
                    </div>
                </div>
                <div aria-hidden="true" className="info-video-end" />
            </section>
            <section aria-labelledby="info-matching-title" className="info-panel info-panel-matching bg-white">
                <div className="info-panel-content mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 pr-10 sm:px-10 md:grid-cols-2 md:gap-14">
                    <div className="info-copy">
                        <h2 id="info-matching-title" className="max-w-lg break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-5xl">
                            잇다를 만든 이유
                        </h2>
                        <p className="mt-6 max-w-md break-keep text-base leading-relaxed text-gray-600 sm:text-lg">
                            2025년 한 해 동안 전국에서 구조된 유실·유기동물은 <strong>9만 5,685마리</strong>였습니다.
                            저희는 이 동물들이 새로운 가족을 만날 수 있도록 입양 희망자와 보호 동물을 연결하는 AI 매칭 서비스 ‘잇다’를 개발했습니다.
                        </p>
                        <a href="https://www.mafra.go.kr/bbs/home/795/578308/artclView.do" className="mt-4 block w-fit text-sm text-gray-600 underline underline-offset-2">
                            출처 · 농림축산식품부 2025년 동물보호·복지 실태조사
                        </a>
                    </div>
                    <div className="relative mx-auto aspect-[6/5] w-full max-w-lg">
                        <img src={enclosurePhoto} alt="실내 울타리 안에 모여 있는 강아지들" loading="lazy" className="info-reveal info-reveal-down absolute top-0 left-0 h-[82%] w-[59%] rounded-3xl object-cover shadow-sm" />
                        <img src={kennelPhoto} alt="철망 너머로 바라보는 강아지들" loading="lazy" className="info-reveal info-reveal-up info-delay-2 absolute right-0 bottom-0 h-[77%] w-[57%] rounded-3xl border-4 border-white object-cover shadow-lg" />
                    </div>
                </div>
            </section>
            <section aria-labelledby="info-service-title" className="info-panel bg-[#fff9f1]">
                <div className="info-panel-content mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 pr-10 sm:px-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
                    <div className="info-copy">
                        <h2 id="info-service-title" className="break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-4xl">
                            PBI 검사를 하여 나에게 맞는 반려견을 찾아보세요
                        </h2>
                        <p className="mt-4 break-keep leading-relaxed text-gray-600">
                            설문조사와 AI 상담으로 자신에게 맞는 반려견을 매칭해드립니다.
                        </p>
                        <button
                            type="button"
                            disabled={isAuthLoading}
                            onClick={() => {
                                if (isLoggedIn) navigate("/survey");
                                else loginDialogRef.current?.showModal();
                            }}
                            className="mt-7 inline-flex cursor-pointer rounded-full bg-[#FF8D1B] px-6 py-3 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600 disabled:cursor-wait disabled:opacity-60"
                        >
                            PBI 검사하러 가기 →
                        </button>
                    </div>
                    <img
                        src={matchingLaptops}
                        alt="성향 설문조사와 AI 상담 화면을 띄운 노트북 두 대"
                        loading="lazy"
                        className="info-reveal info-reveal-zoom info-delay-2 mx-auto block h-auto w-full max-w-[57rem]"
                    />
                </div>
            </section>
            <section aria-labelledby="info-reports-title" className="info-panel info-panel-reports bg-white">
                <div className="info-panel-content mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 pr-10 sm:px-10 md:grid-cols-2 md:gap-14">
                    <div className="info-copy">
                        <h2 id="info-reports-title" className="break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-5xl">
                            반려동물을 잃어버렸거나 발견했다면
                        </h2>
                        <p className="mt-5 max-w-md break-keep leading-relaxed text-gray-600 sm:text-lg">
                            실종·발견 게시판에서 최근 제보를 빠르게 확인할 수 있어요. 제보에 담긴 장소와 특징을 살펴보거나 직접 글을 올려 소식을 알려주세요.
                        </p>
                        <Link to="/post" className="mt-7 inline-flex rounded-full bg-[#FF8D1B] px-6 py-3 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
                            실종·발견 게시글 보기 →
                        </Link>
                    </div>
                    <div className="info-reveal info-delay-1 mx-auto w-full max-w-lg rounded-3xl border border-orange-100 bg-[#fff9f1] p-4 sm:p-7">
                        <p className="mb-4 font-semibold text-gray-700">실종·발견</p>
                        <ul className="grid gap-3">
                            <li className="info-reveal info-reveal-up rounded-2xl border border-orange-100 bg-white px-4 py-4">
                                <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-900">실종</span>
                                <p className="mt-2 font-semibold text-gray-900">공원 근처에서 강아지를 잃어버렸어요</p>
                                <p className="mt-1 text-sm text-gray-600">마지막으로 본 곳 · 공원 입구</p>
                            </li>
                            <li className="info-reveal info-reveal-up info-delay-3 rounded-2xl border border-orange-100 bg-white px-4 py-4">
                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">발견</span>
                                <p className="mt-2 font-semibold text-gray-900">목줄을 찬 강아지를 발견했어요</p>
                                <p className="mt-1 text-sm text-gray-600">발견 장소 · 산책로</p>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
            <section aria-labelledby="info-shelters-title" className="info-panel info-panel-shelters bg-[#fff9f1]">
                <div className="info-panel-content mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 pr-10 sm:px-10 md:grid-cols-2 md:gap-14">
                    <div className="info-copy">
                        <h2 id="info-shelters-title" className="break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-5xl">
                            가까운 보호소에서 보호 중인 동물들을 만나보세요
                        </h2>
                        <p className="mt-5 max-w-md break-keep leading-relaxed text-gray-600 sm:text-lg">
                            보호소 목록에서 가까운 곳을 찾아보세요. 보호소를 선택하면 위치와 연락처, 현재 보호 중인 동물들을 한곳에서 확인할 수 있어요.
                        </p>
                        <Link to="/shelter" className="mt-7 inline-flex rounded-full bg-[#FF8D1B] px-6 py-3 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
                            보호소 둘러보기 →
                        </Link>
                    </div>
                    <InfoShelterCarousel reduceMotion={reduceMotion} />
                </div>
            </section>
            <section aria-labelledby="info-adoption-title" className="info-panel bg-white">
                <div className="info-panel-content mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 pr-10 sm:px-10 md:grid-cols-2 md:gap-14">
                    <div className="info-copy">
                        <h2 id="info-adoption-title" className="break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-5xl">
                            가까운 보호소에서 새로운 가족을 만나보세요
                        </h2>
                        <p className="mt-5 max-w-md break-keep leading-relaxed text-gray-600 sm:text-lg">
                            가까운 보호소에서 입양을 기다리는 동물들을 확인할 수 있어요. 관심 있는 동물의 상세 정보와 보호소 연락처를 보고 바로 입양을 문의해 보세요.
                        </p>
                        <Link to="/adopt" className="mt-7 inline-flex rounded-full bg-[#FF8D1B] px-6 py-3 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
                            입양 가능한 동물 보기 →
                        </Link>
                    </div>
                    <img src="/banners/banner-2.jpg" alt="" loading="lazy" className="info-reveal info-reveal-zoom info-delay-1 mx-auto block aspect-[4/3] w-full max-w-lg rounded-3xl object-cover shadow-lg" />
                </div>
            </section>
            <section aria-labelledby="info-finish-title" className="info-panel bg-[#fff9f1]">
                <div className="info-panel-content mx-auto grid max-w-3xl justify-items-center gap-7 px-8 py-16 text-center">
                    <h2 id="info-finish-title" className="info-reveal info-reveal-up break-keep text-3xl leading-tight font-bold text-gray-900 sm:text-5xl">
                        잇다에서 새로운 만남을 시작해 보세요
                    </h2>
                    <div className="info-reveal info-reveal-up info-delay-2">
                        <Link to="/home" className="inline-flex rounded-full bg-[#FF8D1B] px-7 py-3 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
                            홈으로 가기 →
                        </Link>
                    </div>
                </div>
            </section>
            <div className="info-page-footer">{footer}</div>
            <dialog ref={loginDialogRef} aria-labelledby="info-login-title" className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-[24px] border border-gray-200 bg-white px-7 pt-12 pb-6 text-center shadow-xl backdrop:bg-black/25">
                <form method="dialog" className="absolute top-3 left-3">
                    <button type="submit" aria-label="닫기" className="grid size-9 cursor-pointer place-items-center rounded-full text-2xl text-gray-600 hover:bg-gray-100">×</button>
                </form>
                <h2 id="info-login-title" className="text-xl font-semibold text-gray-900">로그인 후 이용해주세요</h2>
                <Link to="/login" onClick={() => loginDialogRef.current?.close()} className="mt-6 block rounded-xl bg-[#FF8D1B] px-5 py-3.5 font-semibold text-gray-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
                    로그인 하러가기
                </Link>
            </dialog>
        </div>
    );
}
