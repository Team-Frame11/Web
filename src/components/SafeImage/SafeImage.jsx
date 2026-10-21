import { useEffect, useState } from "react";

const SafeImage = ({ src, alt = "", className = "" }) => {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);

    if (!src || failed) {
        return <div role="img" aria-label={alt} className={`bg-gray-200 ${className}`} />;
    }
    return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
};

export default SafeImage;