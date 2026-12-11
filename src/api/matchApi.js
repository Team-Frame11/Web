import client from "./client";

const RECOMMENDATION_PATH = "/api/searches/animals/recommendation";

export async function getRecommendationStatus() {
  const { data } = await client.get(`${RECOMMENDATION_PATH}/status`);
  if (typeof data?.isCheck !== "boolean") {
    throw new Error("검사 상태 응답을 확인할 수 없어요.");
  }
  return { isCheck: data.isCheck, lastCompletedAt: data.lastCompletedAt ?? null };
}

export async function saveRecommendedBreed(recommendation) {
  const breed = recommendation?.replace(/^\[.*?\]\s*/, "").trim();
  if (!breed || ["없음", "null", "undefined"].includes(breed)) {
    throw new Error("저장할 추천 품종이 없어요.");
  }
  await client.post(RECOMMENDATION_PATH, { breed });
}

export async function getRecommendedAnimals(page, size) {
  try {
    const { data } = await client.get(RECOMMENDATION_PATH, { params: { page: page - 1, size } });
    if (!Array.isArray(data?.content)) throw new Error("추천 동물 응답을 확인할 수 없어요.");
    return { items: data.content, totalPages: Math.max(1, data.totalPages ?? 1) };
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}
