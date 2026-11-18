import { useEffect, useState } from "react";

const SafeImage = ({ src, alt = "", className = "", blurred = false }) => {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);

    if (!src || failed) {
        return <div role="img" aria-label={alt} className={`bg-gray-200 ${className}`} />;
    }
    if (blurred) {
        return (
            <div className={`overflow-hidden ${className}`}>
                <img
                    src={src}
                    alt={alt}
                    className="h-full w-full scale-110 object-cover blur-xl"
                    onError={() => setFailed(true)}
                />
            </div>
        );
    }
    return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
};

export default SafeImage;
