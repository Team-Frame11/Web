import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import SafeImage from "../components/SafeImage/SafeImage";
import ShelterModal from "../components/ShelterModal/ShelterModal";
import useFetch from "../hooks/useFetch";
import { fetchShelters } from "../api/petApi";

const COLORS = ["#FFE3C2", "#FFD9D2", "#DDEBFF", "#E2F3DA", "#EEE0FA", "#FFF1B8"];

const colorOf = (name) => {
    let h = 0;
    for (const ch of name ?? "") h = (h * 31 + ch.charCodeAt(0)) % COLORS.length;
    return COLORS[h];
};

const initialOf = (name) => (name ?? "").replace(/[^가-힣A-Za-z0-9]/g, "").charAt(0);

const ShelterList = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: shelters, loading, error } = useFetch(() => fetchShelters(), []);

    if (id && /^\d+$/.test(id)) return <Navigate to="/shelter" replace />;

    return (
        <div className="mx-auto max-w-[1100px] px-6 pt-24 pb-[120px]">
            {loading && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}

            {shelters?.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 보호소가 없어요.</p>}

            <ul className="grid grid-cols-1 gap-x-14 gap-y-7 md:grid-cols-2">
                {shelters?.map((s) => (
                    <li key={s.id}>
                        <Link to={`/shelter/${encodeURIComponent(s.id)}`} className="flex w-full items-start gap-6 text-left text-inherit no-underline">
                            {s.images[0] ? (
                                <SafeImage src={s.images[0]} alt={`${s.name} ${s.isRoadviewPhoto ? "건물 외관 로드뷰" : "시설 사진"}`} className="size-[136px] shrink-0 rounded-2xl object-cover" />
                            ) : (
                                <div
                                    className="flex h-[136px] w-[136px] shrink-0 items-center justify-center rounded-2xl text-4xl font-bold text-[#FF8D1B]"
                                    style={{ backgroundColor: colorOf(s.name) }}
                                >
                                    {initialOf(s.name)}
                                </div>
                            )}
                            <div className="text-sm">
                                <h3 className="mt-3 mb-2 text-xl font-medium">{s.name}</h3>
                                <p className="mb-1 text-gray-500">{s.address}</p>
                                {s.phone && <p>{s.phone}</p>}
                                {s.isRoadviewPhoto && <p className="mt-1 text-xs text-gray-500">© Kakao 로드뷰</p>}
                                {s.photoOnly && <p className="text-gray-500">시설 사진 보기</p>}
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            {id && <ShelterModal key={id} shelterId={id} onClose={() => navigate("/shelter")} />}
        </div>
    );
};

export default ShelterList;
