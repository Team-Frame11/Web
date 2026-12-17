import { lazy, Suspense } from "react";
import { shelterLocation } from "../api/shelterLocations";

const ShelterPinMap = lazy(() => import("./ShelterPinMap"));
const MAP_KEY = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY?.trim();
export function ShelterMapFrame({ center, address, jurisdiction, className = "h-72 sm:h-96" }) {
    const name = center?.trim();
    const location = shelterLocation(name, address, jurisdiction);
    const shelterAddress = location?.address || address?.trim();
    if ((!location && !MAP_KEY) || (!shelterAddress && !name)) return null;

    if (location) {
        return (
            <Suspense fallback={<div className={className}>지도를 불러오는 중…</div>}>
                <ShelterPinMap location={location} name={name} className={className} />
            </Suspense>
        );
    }

    const query = shelterAddress || [jurisdiction?.trim(), name].filter(Boolean).join(" ");
    const mode = shelterAddress ? "place" : "search";
    const mapParams = new URLSearchParams({ key: MAP_KEY, q: query, zoom: "18" });

    return (
        <iframe
            title={`보호소 위치: ${name || shelterAddress}`}
            src={`https://www.google.com/maps/embed/v1/${mode}?${mapParams}`}
            className={`block w-full rounded-lg border border-gray-200 ${className}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
        />
    );
}

export default function AdoptionLocationMap({ center, address, jurisdiction }) {
    const name = center?.trim();
    const location = shelterLocation(name, address, jurisdiction);
    const shelterAddress = location?.address || address?.trim();
    if ((!location && !MAP_KEY) || (!shelterAddress && !name)) return null;

    return (
        <section aria-labelledby="adoption-map-heading" className="mx-auto mb-16 w-full max-w-[1100px] px-6">
            <h2 id="adoption-map-heading" className="mb-4 text-xl font-bold">보호소 위치</h2>
            <p className="mb-3 text-sm text-gray-700">{shelterAddress || name}</p>
            <ShelterMapFrame center={name} address={shelterAddress} jurisdiction={jurisdiction} />
        </section>
    );
}
