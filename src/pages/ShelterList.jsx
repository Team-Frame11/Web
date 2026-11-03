import { Link, useNavigate, useParams } from "react-router-dom";
import ShelterModal from "../components/ShelterModal/ShelterModal";
import SafeImage from "../components/SafeImage/SafeImage";
import useFetch from "../hooks/useFetch";
import { fetchShelters } from "../api/petApi";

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
                        <Link to={`/shelter/${s.id}`} className="flex w-full items-start gap-6 text-left text-inherit no-underline">
                            <SafeImage src={s.images?.[0]} alt={s.name} className="h-[136px] w-[136px] shrink-0 rounded-2xl object-cover" />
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