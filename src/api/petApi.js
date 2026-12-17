import { shelterLocation } from "./shelterLocations";
import client from "./client";
import { getShelterPhotos, localPhotoFacilities, hasRoadviewPhoto } from "./shelterPhotos";

const TYPE_MAP = { all: undefined, dog: "개", cat: "고양이", etc: "기타" };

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

// 같은 시설이 두 이름으로 등록되어 있어 동물 조회에는 원래 이름을 유지한다.
const DAEGU_CENTER = "대구유기동물보호센터";
const DAEGU_ASSOCIATION = "대구유기동물보호협회";
const shelterKey = (name) => norm(name) === DAEGU_ASSOCIATION ? DAEGU_CENTER : norm(name);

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
    state: a.status ?? a.state,
});

const toDetail = (a) => ({
    ...toSummary(a),
    shelter: a.center ? { id: a.center, name: a.center } : null,
    images: a.photoUrl ? [a.photoUrl] : [],
    color: a.color,
    foundPlace: a.location,
    jurisdiction: a.organ,
    neutered: a.neutering ? "O" : "X",
    contact: a.centerNumber,
    vaccinated: vaccineText(a),
});

const toShelter = (s) => ({
    id: s.shelterName,
    name: s.shelterName,
    address: shelterLocation(s.shelterName, s.address)?.address || s.address,
    phone: s.shelterNumber,
    isRoadviewPhoto: hasRoadviewPhoto(s.shelterName),
    images: getShelterPhotos(s.shelterName),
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
            optionalAuth: true,
        })
    );
    if (!Array.isArray(data?.items)) throw new Error(INVALID_RESPONSE);
    return {
        items: data.items.map(toSummary),
        totalPages: Math.max(1, data.totalPages ?? 1),
    };
};

export const fetchPet = async (id) => {
    const data = await request(
        client.get(`/api/searches/animals/${id}`, { optionalAuth: true })
    );
    if (!data || typeof data !== "object" || data.animalId === undefined) throw new Error(INVALID_RESPONSE);
    return toDetail(data);
};

const fetchAnimalsByCenter = async (center) => {
    const fetchPage = (p) =>
        request(
            client.get("/api/searches/animals", {
                params: { center, page: p, size: 100 },
                optionalAuth: true,
            })
        );

    const first = await fetchPage(0);
    if (!Array.isArray(first?.content)) throw new Error(INVALID_RESPONSE);

    const totalPages = Math.max(1, first.totalPages ?? 1);
    const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) => fetchPage(i + 1))
    );

    return [first, ...rest]
        .flatMap((d) => d.content ?? [])
        .map((a) => toSummary({ ...a, center }));
};

export const fetchShelterAnimals = async (centers) => {
    const groups = await Promise.all(centers.map(fetchAnimalsByCenter));
    return [...new Map(groups.flat().map((animal) => [animal.id, animal])).values()];
};

export const fetchShelters = async () => {
    const data = await request(
        client.get("/api/searches/shelters", { optionalAuth: true })
    );
    if (!Array.isArray(data)) throw new Error(INVALID_RESPONSE);
    const centers = data.filter((s) => shelterKey(s.shelterName) === DAEGU_CENTER);
    const primary = centers.find((s) => norm(s.shelterName) === DAEGU_CENTER) ?? centers[0];
    const shelters = data
        .filter((s) => s === primary || shelterKey(s.shelterName) !== DAEGU_CENTER)
        .map((s) => ({
            ...toShelter(s),
            centerNames: s === primary ? centers.map((item) => item.shelterName) : [s.shelterName],
        }));
    const names = new Set(shelters.map((shelter) => norm(shelter.name)));
    return [...shelters, ...localPhotoFacilities.filter((shelter) => !names.has(norm(shelter.name)))];
};

export const fetchShelter = async (id) => {
    const list = await fetchShelters();
    const s = list.find((x) => shelterKey(x.name) === shelterKey(id));
    if (!s) throw new Error("보호소를 찾을 수 없어요.");
    return s;
};
