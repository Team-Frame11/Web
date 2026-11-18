import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getAnimalHides, hideAnimal } from "../../api/animalHideApi";
import Pagination from "../../components/Pagination/Pagination";
import SafeImage from "../../components/SafeImage/SafeImage";
import { reportErrorMessage } from "./animalHideLables";

export default function AnimalHideList() {
    const [searchParams] = useSearchParams();
    const pageParam = Number(searchParams.get("page"));
    const page = Number.isInteger(pageParam) && pageParam > 0 && pageParam <= 2147483647 ? pageParam : 1;

    return <AnimalList key={page} page={page} />;
}

function AnimalList({ page }) {
    const [, setSearchParams] = useSearchParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [pendingIds, setPendingIds] = useState([]);
    const [toggleError, setToggleError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getAnimalHides({ page }, controller.signal)
            .then((response) => {
                if (!controller.signal.aborted) setData(response);
            })
            .catch((failure) => {
                if (!controller.signal.aborted) {
                    setError(reportErrorMessage(failure, "유기동물 목록을 불러오지 못했습니다."));
                }
            });
        return () => controller.abort();
    }, [page, attempt]);

    function retry() {
        setError("");
        setAttempt((value) => value + 1);
    }

    function selectPage(nextPage) {
        setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {});
    }

    async function toggleHide(animal) {
        setToggleError("");
        setPendingIds((ids) => [...ids, animal.animalId]);
        try {
            const updated = await hideAnimal(animal.animalId);
            const nextHide = typeof updated?.hide === "boolean" ? updated.hide : !animal.hide;
            setData((prev) => ({
                ...prev,
                items: prev.items.map((item) =>
                    item.animalId === animal.animalId ? { ...item, hide: nextHide } : item
                ),
            }));
        } catch (failure) {
            setToggleError(reportErrorMessage(failure, "모자이크 처리를 변경하지 못했습니다."));
        } finally {
            setPendingIds((ids) => ids.filter((id) => id !== animal.animalId));
        }
    }

    if (error) {
        return (
            <div>
                <p role="alert" className="text-red-700">{error}</p>
                <button type="button" className="mt-2 underline" onClick={retry}>다시 불러오기</button>
            </div>
        );
    }

    if (!data) return <p role="status">유기동물 목록을 불러오고 있습니다.</p>;

    if (data.items.length === 0) {
        return <p className="rounded-xl border border-gray-200 p-8 text-center">표시할 유기동물이 없습니다.</p>;
    }

    return (
        <>
            {toggleError && <p role="alert" className="mb-4 text-red-700">{toggleError}</p>}
            <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
                {data.items.map((animal) => (
                    <li key={animal.animalId} className="rounded-xl border border-gray-200 p-3">
                        <SafeImage
                            src={animal.photoUrl}
                            alt={animal.breed ?? ""}
                            blurred={animal.hide === true}
                            className="aspect-square w-full rounded-md object-cover"
                        />
                        <p className="mt-2 text-sm font-semibold">{animal.breed}</p>
                        <p className="text-xs text-gray-600">{animal.noticeNumber}</p>
                        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={animal.hide === true}
                                disabled={pendingIds.includes(animal.animalId)}
                                onChange={() => toggleHide(animal)}
                            />
                            모자이크 처리
                        </label>
                    </li>
                ))}
            </ul>
            {data.totalPages > 1 && (
                <Pagination page={page} totalPages={data.totalPages} onChange={selectPage} />
            )}
        </>
    );
}
