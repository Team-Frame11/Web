import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function ShelterPinMap({ location, name, className }) {
    const container = useRef(null);

    useEffect(() => {
        const map = L.map(container.current, { scrollWheelZoom: false }).setView(location.point, 17);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        const label = document.createElement("strong");
        label.textContent = location.approximate ? "등록 주소 부근" : name;
        L.circleMarker(location.point, { radius: 9, color: "white", weight: 3, fillColor: "#e75009", fillOpacity: 1 })
            .addTo(map).bindTooltip(label, { permanent: true, direction: "top", offset: [0, -10] });
        const observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(container.current);
        return () => {
            observer.disconnect();
            map.remove();
        };
    }, [location, name]);

    const url = location.id ? `https://place.map.kakao.com/${location.id}`
        : `https://map.kakao.com/link/search/${encodeURIComponent(location.address)}`;
    return (
        <>
            <div ref={container} aria-label={`${name} 위치`} className={`isolate w-full rounded-lg border border-gray-200 ${className}`} />
            <div className="flex flex-wrap justify-between gap-2 pt-2 text-sm">
                {location.address && <span>방문 전 보호소에 정확한 위치를 문의해 주세요.</span>}
                <a href={url} target="_blank" rel="noreferrer" className="ml-auto text-blue-700 underline">카카오맵에서 열기 ↗</a>
            </div>
        </>
    );
}
