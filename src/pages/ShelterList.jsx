import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import ShelterModal from "../components/ShelterModal/ShelterModal";
import SafeImage from "../components/SafeImage/SafeImage";
import { useQuery } from "@tanstack/react-query";
import { shelterListQuery, shelterPath } from "../api/petApi";
import shelterPlaceholder from "../assets/shelter-default.png";

const ShelterList = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: shelters, isPending, error } = useQuery(shelterListQuery);

    if (id && /^\d+$/.test(id)) return <Navigate to="/shelter" replace />;

    return (
        <div className="mx-auto max-w-[1100px] px-6 pt-24 pb-[120px]">
            {isPending && <p className="py-20 text-center text-sm text-gray-500">불러오는 중...</p>}
            {error && <p className="py-20 text-center text-sm text-gray-500">{error.message}</p>}

            {shelters?.length === 0 && <p className="py-20 text-center text-sm text-gray-500">등록된 보호소가 없어요.</p>}

            <ul className="grid grid-cols-1 gap-x-14 gap-y-7 md:grid-cols-2">
                {shelters?.map((s) => (
                    <li key={s.id}>
                        <Link to={shelterPath(s.id)} className="flex w-full items-start gap-6 text-left text-inherit no-underline">
                            <SafeImage src={shelterPlaceholder} alt="" className="h-[136px] w-[136px] shrink-0 rounded-2xl object-cover" />
                            <div className="text-sm">
                                <h3 className="mt-3 mb-2 text-xl font-medium">{s.name}</h3>
                                <p className="mb-1 text-gray-500">{s.address}</p>
                                <p>{s.phone}</p>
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
