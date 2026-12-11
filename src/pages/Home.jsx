
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../components/Pagination/Pagination";
import SafeImage from "../components/SafeImage/SafeImage";
import RecentPostPanel from "../components/RecentPostPanel.jsx";
import useFetch from "../hooks/useFetch";
import { fetchPets } from "../api/petApi";
import { petSummary } from "../utils/formatPet";
import { useAuth } from "../auth/AuthContext";

import PbiLoginDialog from "../components/PbiLoginDialog";
import poodle from "../assets/home-poodle.webp";
import terrier from "../assets/home-terrier.webp";
import cat from "../assets/home-cat.webp";
import chihuahua from "../assets/home-chihuahua.webp";

const Home = () => {
    const loginDialogRef = useRef(null);
    const navigate = useNavigate();
    const [page, setPage] = useState(1);

    const { user, isLoggedIn, isAuthLoading, hasCompletedPbi } = useAuth();

    const { data, loading, error } = useFetch(
        () => fetchPets({ page, size: 6 }),
        [page, isLoggedIn, user],
        !isAuthLoading
    );

    return (
        <div className="pb-24 pt-8 md:pt-16">
            <section className="relative isolate overflow-hidden bg-[#fcf9f2]">
                <div className="mx-auto grid max-w-[1440px] items-center px-6 py-12 md:min-h-[490px] md:grid-cols-2 md:px-12">
                    <div className="relative z-10">
                        <div aria-hidden="true" className="mb-5 flex h-20 w-24 items-end justify-center overflow-hidden rounded-[37%_63%_38%_62%/49%_68%_32%_51%] bg-[#ff5959] shadow-[-12px_-10px_24px_#ff595966] md:h-28 md:w-36">
                            <img src={terrier} alt="" className="h-[76%] w-auto object-contain" />
                        </div>
                        <h1 className="break-keep text-3xl leading-snug font-bold text-[#FF8D1B] lg:text-[42px]">
                            사람과 동물, 관계를 잇다<br />
                            모든 반려동물을 따뜻한 품으로
                        </h1>
                        <p className="mt-3 max-w-sm break-keep text-[#57534e]">
                            잇다는 AI 상담을 바탕으로 근처 보호소에 보호 중인 동물들과 연결해 드립니다.
                        </p>
                        <div className="mt-5 flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled={isAuthLoading}
                                onClick={() => isLoggedIn ? navigate(hasCompletedPbi ? "/match" : "/survey") : loginDialogRef.current?.showModal()}
                                className="cursor-pointer rounded-full bg-[#ff8d1b] px-5 py-2.5 font-bold text-[#ffffff] hover:bg-orange-400 disabled:opacity-60"
                            >
                                AI 상담하러 가기 →
                            </button>
                            <Link to="/info" className="rounded-full bg-[#ffda00] px-5 py-2.5 font-bold text-[#ffffff] hover:bg-yellow-300">
                                잇다 더 알아보기 →
                            </Link>
                        </div>
                    </div>
                    <div aria-hidden="true" className="relative isolate mx-auto mt-8 h-[clamp(230px,42vw,490px)] w-full max-w-[620px] md:mt-0">
                        <div className="absolute inset-0 -z-20 rotate-[-8deg] rounded-[45%_55%_58%_42%/45%_36%_64%_55%] bg-[#ffe8c3] md:-right-24" />
                        <div className="absolute inset-[12%_12%_8%] -z-10 rotate-12 rounded-[37%_63%_36%_64%/43%_41%_59%_57%] bg-[#ffa344]" />
                        <img src={poodle} alt="" className="absolute left-[43%] top-0 h-[78%] w-auto max-w-none -translate-x-1/2 object-contain" />
                        <div className="absolute right-[2%] top-[15%] flex h-[24%] aspect-square items-end justify-center rounded-[48%_52%_44%_56%] bg-[#73cc96] shadow-[0_0_24px_#73cc9699]">
                            <img src={chihuahua} alt="" className="h-[72%] w-auto object-contain" />
                        </div>
                        <div className="absolute bottom-[2%] left-0 flex h-[27%] w-[21%] items-end justify-center rounded-[52%_48%_46%_54%/65%_66%_34%_35%] bg-[#92d4dc] shadow-[0_0_24px_#92d4dc99]">
                            <img src={cat} alt="" className="h-[86%] w-auto object-contain" />
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-[1280px] px-6 md:px-10">
                <section className="mt-14 md:mt-24" aria-labelledby="home-adopt-heading">
                    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
                        <h2 id="home-adopt-heading" className="text-2xl font-bold md:text-3xl">가족을 기다리고 있어요</h2>
                        <Link to="/adopt" className="font-semibold text-orange-700 hover:underline">전체 보기 →</Link>
                    </div>

                    {isAuthLoading && (
                        <p className="py-20 text-center text-sm text-gray-500">
                            로그인 정보를 확인하고 있어요...
                        </p>
                    )}

                    {!isAuthLoading && loading && (
                        <p className="py-20 text-center text-sm text-gray-500">
                            불러오는 중...
                        </p>
                    )}

                    {!isAuthLoading && error && (
                        <p className="py-20 text-center text-sm text-gray-500">
                            {error.message}
                        </p>
                    )}

                    {!isAuthLoading && data?.items.length === 0 && (
                        <p className="py-20 text-center text-sm text-gray-500">
                            등록된 동물이 없어요.
                        </p>
                    )}

                    {!isAuthLoading && data?.items.length > 0 && (
                        <>
                            <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
                                {data.items.map((p) => (
                                    <li key={p.id}>
                                        <Link
                                            to={`/adopt/${p.id}`}
                                            className="block h-full rounded-3xl bg-white p-3 text-inherit shadow-[0_2px_18px_#00000014] transition-shadow hover:shadow-lg md:p-5"
                                        >
                                            <SafeImage
                                                src={p.thumbnail}
                                                alt={p.breed || p.name}
                                                className="aspect-[190/184] w-full rounded-xl object-cover"
                                            />

                                            <p className="mt-2.5 mb-1 text-base">
                                                <b>{p.breed || p.name}</b>
                                            </p>

                                            <p className="text-xs text-gray-600">
                                                {petSummary(p)}
                                            </p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            <Pagination
                                page={page}
                                totalPages={Math.max(1, data.totalPages ?? 1)}
                                onChange={setPage}
                            />
                        </>
                    )}
                </section>
                <RecentPostPanel />
            </div>
            <PbiLoginDialog dialogRef={loginDialogRef} />
        </div>
    );
};

export default Home;
