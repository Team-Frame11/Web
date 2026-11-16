import client from "./client";
import { shelters } from "../mocks/shelters";

const TYPE_MAP = { all: undefined, dog: "개", cat: "고양이", etc: "기타축종" };

const STATUS_MESSAGES = {
    400: "요청 값을 확인해 주세요.",
    401: "로그인이 필요해요. 다시 로그인해 주세요.",
    403: "접근 권한이 없어요.",
    404: "정보를 찾을 수 없어요.",
    500: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
};

const INVALID_RESPONSE = "서버 응답 형식이 올바르지 않아요. 서버 주소와 프록시 설정을 확인해 주세요.";

const breedName = (breed) => (breed ?? "").replace(/^\[.*?\]\s*/, "");

const norm = (s) => (s ?? "").replace(/\s+/g, "");

const vaccineText = (a) => {
    const items = [
        ["심장사상충", a.heart],
        ["파보", a.parvo],
        ["코로나", a.corona],
        ["홍역", a.canine],
    ]
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${k} ${v}`);
    return items.length ? items.join(" · ") : "정보 없음";
};

const toSummary = (a) => ({
    id: a.animalId,
    name: a.type,
    breed: breedName(a.breed),
    thumbnail: a.photoUrl,
    type: a.type,
    gender: a.gender,
    age: a.age,
    weight: a.weight,
    center: a.center,
    noticeNumber: a.noticeNumber,
    foundPlace: a.location,
    state: a.state,
});

const findShelter = (center) => {
    const s = shelters.find((x) => norm(x.name) === norm(center));
    return s ? { id: s.id, name: s.name, logo: s.logo } : null;
};

const toDetail = (a) => ({
    ...toSummary(a),
    shelter: findShelter(a.center),
    images: a.photoUrl ? [a.photoUrl] : [],
    color: a.color,
    foundPlace: a.location,
    jurisdiction: a.organ,
    neutered: a.neutering ? "O" : "X",
    contact: a.centerNumber,
    vaccinated: vaccineText(a),
});

const request = async (promise) => {
    try {
        const res = await promise;
        return res.data;
    } catch (e) {
        const status = e.response?.status;
        const message = status
            ? e.response.data?.message ?? STATUS_MESSAGES[status] ?? "요청에 실패했어요."
            : "서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.";
        const err = new Error(message);
        err.status = status;
        throw err;
    }
};

export const fetchPets = async ({ species = "all", page = 1, size = 12 } = {}) => {
    const data = await request(
        client.get("/api/animals", {
            params: { page, size, type: TYPE_MAP[species] },
        })
    );
    if (!Array.isArray(data?.items)) throw new Error(INVALID_RESPONSE);
    return {
        items: data.items.map(toSummary),
        totalPages: Math.max(1, data.totalPages ?? 1),
    };
};

export const fetchPet = async (id) => {
    const data = await request(client.get(`/api/animals/${id}`));
    if (!data || typeof data !== "object" || data.animalId === undefined) throw new Error(INVALID_RESPONSE);
    return toDetail(data);
};

const wait = (v) => new Promise((r) => setTimeout(() => r(v), 200));

export const fetchShelters = () => wait(shelters);

export const fetchShelter = (id) => {
    const s = shelters.find((x) => x.id === Number(id));
    return s ? wait(s) : Promise.reject(new Error("보호소를 찾을 수 없어요."));
};

export const fetchShelterPets = async (shelterId, page = 1, size = 12) => {
    const shelter = shelters.find((x) => x.id === Number(shelterId));
    if (!shelter) return { items: [], totalPages: 1 };

    const fetchPage = (p) =>
        request(client.get("/api/animals", { params: { page: p, size: 100 } }));

    const first = await fetchPage(1);
    if (!Array.isArray(first?.items)) throw new Error(INVALID_RESPONSE);

    const serverPages = Math.max(1, first.totalPages ?? 1);
    const rest = await Promise.all(
        Array.from({ length: serverPages - 1 }, (_, i) => fetchPage(i + 2))
    );

    const matched = [first, ...rest]
        .flatMap((d) => d.items ?? [])
        .filter((a) => norm(a.center) === norm(shelter.name));

    const start = (page - 1) * size;
    const pageItems = matched.slice(start, start + size);

    const items = await Promise.all(
        pageItems.map(async (a) => {
            const summary = toSummary(a);
            try {
                const d = await request(client.get(`/api/animals/${a.animalId}`));
                return {
                    ...summary,
                    color: d.color,
                    neutered: d.neutering ? "O" : "X",
                };
            } catch {
                return summary;
            }
        })
    );

    return {
        items,
        totalPages: Math.max(1, Math.ceil(matched.length / size)),
    };
};