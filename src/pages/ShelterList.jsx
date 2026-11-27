import { Link, useNavigate, useParams } from "react-router-dom";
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

    return (
        <div className="mx-auto max-w-[1100px] px-6 pt-24 pb-[120px]">
            {loading && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}

            <ul className="grid grid-cols-1 gap-x-14 gap-y-7 md:grid-cols-2">
                {shelters?.map((s) => (
                    <li key={s.id}>
                        <Link to={`/shelter/${encodeURIComponent(s.id)}`} className="flex w-full items-start gap-6 text-left text-inherit no-underline">
                            <div
                                className="flex h-[136px] w-[136px] shrink-0 items-center justify-center rounded-2xl text-4xl font-bold text-[#FF8D1B]"
                                style={{ backgroundColor: colorOf(s.name) }}
                            >
                                {initialOf(s.name)}
                            </div>
                            <div className="text-sm">
                                <h3 className="mt-3 mb-2 text-xl font-medium">{s.name}</h3>
                                <p className="mb-1 text-gray-500">{s.address}</p>
                                <p>{s.phone}</p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            {id && <ShelterModal shelterId={id} onClose={() => navigate("/shelter")} />}
        </div>
    );
};

export default ShelterList;