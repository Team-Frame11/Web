import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { shelterListQuery, shelterPath } from "../api/petApi";
import shelterPlaceholder from "../assets/shelter-default.png";
import SafeImage from "./SafeImage/SafeImage";

export default function InfoShelterCarousel({ reduceMotion }) {
    const { data: shelters, isPending, error } = useQuery(shelterListQuery);
    const [index, setIndex] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [visible, setVisible] = useState(false);
    const carouselRef = useRef(null);
    const count = shelters?.length ?? 0;

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(carouselRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (count < 2 || reduceMotion || hovered || focused || !visible) return;
        const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), 4500);
        return () => window.clearInterval(timer);
    }, [count, index, reduceMotion, hovered, focused, visible]);

    function move(direction) {
        setIndex((current) => (current + direction + count) % count);
    }

    const positions = count > 2 ? [-1, 0, 1] : count === 2 ? [0, 1] : [0];

    return (
        <div ref={carouselRef} role="region" aria-label="보호소 둘러보기" className="info-reveal info-reveal-up info-delay-2 mx-auto w-full max-w-lg min-w-0" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}>
            {isPending && <p className="px-4 py-10 text-center text-gray-600">보호소를 불러오는 중이에요.</p>}
            {error && <p className="px-4 py-10 text-center text-gray-600">보호소를 불러오지 못했어요.</p>}
            {count > 0 && (
                <>
                    <div className="isolate flex items-center">
                        {positions.map((offset) => {
                            const shelter = shelters[(index + offset + count) % count];
                            if (offset !== 0) {
                                return (
                                    <button key={offset} type="button" onClick={() => move(offset)} aria-label={shelter.name + " 미리 보기"} className={`relative z-0 aspect-[3/4] min-w-0 flex-1 cursor-pointer overflow-hidden rounded-xl shadow-md after:pointer-events-none after:absolute after:inset-0 after:bg-black/45 ${offset < 0 ? "-mr-5 sm:-mr-9" : "-ml-5 sm:-ml-9"}`}>
                                        <SafeImage src={shelterPlaceholder} alt="" className="h-full w-full object-cover" />
                                    </button>
                                );
                            }
                            return (
                                <Link key={offset} to={shelterPath(shelter.id)} className="relative z-10 aspect-[5/4] min-w-0 flex-[2.2] overflow-hidden rounded-2xl bg-slate-800 shadow-[0_16px_36px_rgba(15,23,42,0.35)] ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">
                                    <div key={shelter.id} className="info-shelter-slide absolute inset-0">
                                        <SafeImage src={shelterPlaceholder} alt="" className="h-full w-full object-cover" />
                                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-7 pb-3 text-sm font-semibold text-white sm:text-base">{shelter.name}</span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                    {count > 1 && (
                        <div className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-700">
                            <button type="button" aria-label="이전 보호소" onClick={() => move(-1)} className="cursor-pointer rounded-full border border-orange-100 bg-white px-3 py-1.5">←</button>
                            <span aria-label={`전체 ${count}곳 중 ${index + 1}번째`}>{index + 1} / {count}</span>
                            <button type="button" aria-label="다음 보호소" onClick={() => move(1)} className="cursor-pointer rounded-full border border-orange-100 bg-white px-3 py-1.5">→</button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
