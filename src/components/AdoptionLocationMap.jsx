const MAP_KEY = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY?.trim();
const SAMDEOK_ADDRESS = "대구광역시 중구 달구벌대로 2145";

function getShelterAddress(name, address) {
    return address?.trim() ||
        (name?.replace(/\s+/g, "") === "대구시수의사회(삼덕)" ? SAMDEOK_ADDRESS : "");
}

export function ShelterMapFrame({ center, address, jurisdiction, className = "h-72 sm:h-96" }) {
    const name = center?.trim();
    const shelterAddress = getShelterAddress(name, address);
    if (!MAP_KEY || (!shelterAddress && !name)) return null;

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
    const shelterAddress = getShelterAddress(name, address);
    if (!MAP_KEY || (!shelterAddress && !name)) return null;

    return (
        <section aria-labelledby="adoption-map-heading" className="mx-auto mb-16 w-full max-w-[1100px] px-6">
            <h2 id="adoption-map-heading" className="mb-4 text-xl font-bold">보호소 위치</h2>
            <p className="mb-3 text-sm text-gray-700">{shelterAddress || name}</p>
            <ShelterMapFrame center={name} address={shelterAddress} jurisdiction={jurisdiction} />
        </section>
    );
}
