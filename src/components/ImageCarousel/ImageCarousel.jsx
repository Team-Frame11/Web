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
    const arrow = "cursor-pointer text-5xl font-extralight text-gray-500";
    const dotBase = dark ? "border-gray-400" : "border-white";
    const dotOn = dark ? "bg-gray-400" : "bg-white";
    const dotOff = dark ? "bg-white" : "bg-white/30";

    return (
        <div className={`flex items-center justify-center ${gap}`}>
            {many && (
                <button type="button" aria-label="이전 사진" onClick={() => move(-1)} className={arrow}>‹</button>
            )}

            <div className={`relative overflow-hidden ${frameClassName}`}>
                <div
                    className="flex h-full transition-transform duration-300"
                    style={{ transform: `translateX(-${index * 100}%)` }}
                >
                    {list.map((src, i) => (
                        <SafeImage key={i} src={src} alt={`${alt} ${i + 1}`} className={`h-full w-full shrink-0 ${imgClassName}`} />
                    ))}
                </div>

                {many && (
                    <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
                        {list.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-label={`${i + 1}번째 사진`}
                                aria-current={i === index}
                                onClick={() => setIndex(i)}
                                className={`h-3 w-3 cursor-pointer rounded-full border ${dotBase} ${i === index ? dotOn : dotOff}`}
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