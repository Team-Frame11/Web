import { useEffect, useState } from "react";
import SafeImage from "../SafeImage/SafeImage";

const ImageCarousel = ({
                           images,
                           alt = "",
                           gap = "gap-4",
                           frameClassName = "",
                           imgClassName = "object-cover",
                           dark = false,
                       }) => {
    const list = images?.length ? images : [null];
    const many = list.length > 1;
    const [index, setIndex] = useState(0);

    useEffect(() => setIndex(0), [list.length]);

    const move = (d) => setIndex((i) => (i + d + list.length) % list.length);
    const arrow = "cursor-pointer text-5xl font-extralight text-gray-500 outline-none focus:outline-none select-none";

    return (
        <div className={`flex items-center justify-center ${gap}`}>
            {many && (
                <button type="button" aria-label="이전 사진" onClick={() => move(-1)} className={arrow}>‹</button>
            )}

            <div className={`relative overflow-hidden ${frameClassName}`}>
                <div
                    className="flex h-full w-full transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${index * 100}%)` }}
                >
                    {list.map((src, i) => (
                        <div key={i} className="h-full w-full shrink-0 overflow-hidden">
                            <SafeImage src={src} alt={`${alt} ${i + 1}`} className={`h-full w-full ${imgClassName}`} />
                        </div>
                    ))}
                </div>

                {many && (
                    <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2">
                        {list.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-label={`${i + 1}번째 사진`}
                                aria-current={i === index}
                                onClick={() => setIndex(i)}
                                className={`h-2.5 w-2.5 cursor-pointer rounded-full border border-white outline-none focus:outline-none transition-colors ${
                                    i === index
                                        ? "bg-white"
                                        : "bg-white/40"
                                }`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {many && (
                <button type="button" aria-label="다음 사진" onClick={() => move(1)} className={arrow}>›</button>
            )}
        </div>
    );
};

export default ImageCarousel;