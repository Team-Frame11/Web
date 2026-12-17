import { shelterLocation } from "../api/shelterLocations";

export function ShelterMapFrame({ center, address, jurisdiction, className = "h-72 sm:h-96" }) {
    const location = shelterLocation(center, address, jurisdiction);
    const query = location?.point.join(",") || address?.trim()
        || (center?.trim() && [jurisdiction?.trim(), center.trim()].filter(Boolean).join(" "));
    if (!query) return null;

    const embed = new URLSearchParams({ q: query, z: location?.approximate ? "16" : "18", hl: "ko", output: "embed" });
    const search = new URLSearchParams({ api: "1", query });
    return (
        <>
            <iframe
                title={`보호소 위치: ${center || address}`}
                src={`https://www.google.com/maps?${embed}`}
                className={`block w-full rounded-lg border border-gray-200 ${className}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                {location?.approximate && <span>등록 주소 부근입니다. 방문 전 보호소에 위치를 문의해 주세요.</span>}
                <a href={`https://www.google.com/maps/search/?${search}`} target="_blank" rel="noopener noreferrer"
                    className="ml-auto text-blue-700 underline">
                    Google 지도에서 열기 ↗
                </a>
            </div>
        </>
    );
}

export default function AdoptionLocationMap({ center, address, jurisdiction }) {
    const shelterAddress = shelterLocation(center, address, jurisdiction)?.address || address?.trim();
    if (!shelterAddress && !center?.trim()) return null;

    return (
        <section aria-labelledby="adoption-map-heading" className="mx-auto mb-16 w-full max-w-[1100px] px-6">
            <h2 id="adoption-map-heading" className="mb-4 text-xl font-bold">보호소 위치</h2>
            <p className="mb-3 text-sm text-gray-700">{shelterAddress || center}</p>
            <ShelterMapFrame center={center} address={address} jurisdiction={jurisdiction} />
        </section>
    );
}
