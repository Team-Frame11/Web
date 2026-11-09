
import client from "./client";
import { pets } from "../mocks/data";
import { shelters } from "../mocks/shelters";

const TYPE_MAP = {
    all: undefined,
    dog: "개",
    cat: "고양이",
    etc: "기타축종",
};

const STATUS_MESSAGES = {
    400: "요청 값을 확인해 주세요.",
    401: "로그인이 필요해요. 다시 로그인해 주세요.",
    403: "접근 권한이 없어요.",
    404: "정보를 찾을 수 없어요.",
    500: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
};

const INVALID_RESPONSE =
    "서버 응답 형식이 올바르지 않아요. 서버 주소와 프록시 설정을 확인해 주세요.";

const breedName = (breed) =>
    (breed ?? "").replace(/^\[.*?\]\s*/, "");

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
});

const findShelter = (center) => {
    const s = shelters.find((x) => x.name === center);
    return s ? { id: s.id, name: s.name, logo: s.logo } : null;
};

const vaccineText = (a) => {
    const vaccines = [
        ["심장사상충", a.heart],
        ["파보", a.parvo],
        ["코로나", a.corona],
        ["홍역", a.canine],
    ].filter(([, value]) => value !== null && value !== undefined && value !== "");

    if (vaccines.length === 0) {
        return "정보 없음";
    }

    return vaccines
        .map(([name, value]) => `${name} ${value}`)
        .join(" · ");
};

const toDetail = (a) => ({
    ...toSummary(a),
    shelter: findShelter(a.center),
    images: [a.photoUrl],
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
            ? e.response.data?.message ??
            STATUS_MESSAGES[status] ??
            "요청에 실패했어요."
            : "서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.";

        const err = new Error(message);
        err.status = status;
        throw err;
    }
};

export const fetchPets = async ({
                                    species = "all",
                                    page = 1,
                                    size = 12,
                                } = {}) => {
    const data = await request(
        client.get("/api/v1/animals", {
            params: {
                page,
                size,
                type: TYPE_MAP[species],
            },
            optionalAuth: true,
        })
    );

    if (!Array.isArray(data?.items)) {
        throw new Error(INVALID_RESPONSE);
    }

    return {
        ...data,
        totalPages: Math.max(1, Number(data.totalPages) || 1),
        items: data.items.map(toSummary),
    };
};

export const fetchPet = async (id) => {
    const data = await request(
        client.get(`/api/v1/animals/${id}`, {
            optionalAuth: true,
        })
    );

    if (!data || typeof data !== "object" || data.animalId === undefined) {
        throw new Error(INVALID_RESPONSE);
    }

    return toDetail(data);
};

const wait = (v) => new Promise((r) => setTimeout(() => r(v), 200));

const paginate = (list, page, size) => ({
    items: list.slice((page - 1) * size, page * size),
    totalPages: Math.max(1, Math.ceil(list.length / size)),
});

export const fetchShelters = () => wait(shelters);

export const fetchShelter = (id) => {
    const s = shelters.find((x) => x.id === Number(id));
    return s ? wait(s) : Promise.reject(new Error("보호소를 찾을 수 없어요."));
};

export const fetchShelterPets = (shelterId, page = 1) =>
    wait(paginate(pets.filter((p) => p.shelterId === Number(shelterId)), page, 3));
