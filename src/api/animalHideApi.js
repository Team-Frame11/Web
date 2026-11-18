import client from "./client";

export async function getAnimalHides({ page }, signal) {
    const { data } = await client.get("/api/animals", { params: { page, size: 20 }, signal });
    return data;
}

export async function hideAnimal(animalId) {
    const { data } = await client.put(`/api/animals/${encodeURIComponent(animalId)}`);
    return data;
}
