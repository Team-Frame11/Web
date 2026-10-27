import { pets, shelters } from "../mocks/data";

const wait = (v) => new Promise((r) => setTimeout(() => r(v), 200));
const paginate = (list, page, size) => ({
    items: list.slice((page - 1) * size, page * size),
    totalPages: Math.max(1, Math.ceil(list.length / size)),
});

export const fetchPets = ({ species = "all", page = 1 } = {}) =>
    wait(paginate(species === "all" ? pets : pets.filter((p) => p.species === species), page, 12));

export const fetchPet = (id) => {
    const pet = pets.find((p) => p.id === Number(id));
    if (!pet) return Promise.reject(new Error("동물을 찾을 수 없어요."));
    const { id: sid, name, logo } = shelters.find((s) => s.id === pet.shelterId);
    return wait({ ...pet, shelter: { id: sid, name, logo } });
};

export const fetchShelters = () => wait(shelters);

export const fetchShelter = (id) => {
    const s = shelters.find((x) => x.id === Number(id));
    return s ? wait(s) : Promise.reject(new Error("보호소를 찾을 수 없어요."));
};

export const fetchShelterPets = (shelterId, page = 1) =>
    wait(paginate(pets.filter((p) => p.shelterId === Number(shelterId)), page, 3));