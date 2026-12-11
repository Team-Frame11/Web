import client from "./client";
import { getSavedInterviewResult } from "./aiApi";

const STATUS_MESSAGES = {
  400: "요청 값을 확인해 주세요.",
  401: "로그인이 필요해요. 다시 로그인해 주세요.",
  403: "접근 권한이 없어요.",
  404: "정보를 찾을 수 없어요.",
  500: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
};

let cachedMatchInfo = null;

export function setCachedMatchInfo(info) {
  cachedMatchInfo = info;
  if (typeof window !== "undefined" && window.sessionStorage && info) {
    try {
      window.sessionStorage.setItem("match", JSON.stringify(info));
    } catch {}
  }
}

export function getCachedMatchInfo() {
  if (cachedMatchInfo) return cachedMatchInfo;
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const stored = window.sessionStorage.getItem("match");
      if (stored) {
        cachedMatchInfo = JSON.parse(stored);
        return cachedMatchInfo;
      }
    } catch {}
  }
  return null;
}

export async function saveRecommendedBreed(breedOrData) {
  const rawBreed =
    typeof breedOrData === "string"
      ? breedOrData
      : breedOrData?.breed ?? breedOrData?.recommendation ?? "";

  const breed = rawBreed
    .toString()
    .trim()
    .replace(/^\[.*?\]\s*/, "")
    .slice(0, 255);

  if (!breed || breed === "없음" || breed === "null" || breed === "undefined") {
    throw new Error("저장할 추천 품종이 없습니다.");
  }

  try {
    const { data } = await client.post("/api/searches/animals/recommendation", {
      breed,
    });
    return data;
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "추천 품종 저장 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function getRecommendedAnimals(options = {}) {
  const page = options.page ?? 0;
  const size = options.size ?? 30;
  const params = {
    page,
    size,
    ...(options.sort ? { sort: options.sort } : {}),
  };

  try {
    const { data } = await client.get("/api/searches/animals/recommendation", {
      params,
    });

    const content = Array.isArray(data?.content) ? data.content : [];
    return {
      ...data,
      content,
      items: content,
      page: data?.number ?? page,
      size: data?.size ?? size,
      totalElements: data?.totalElements ?? content.length,
      totalPages: data?.totalPages ?? 1,
      first: data?.first ?? true,
      last: data?.last ?? true,
      empty: data?.empty ?? content.length === 0,
    };
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "저장된 추천 품종 유기동물 조회 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

async function fetchAllPages(fetchPageFn, pageSize = 100) {
  const firstPage = await fetchPageFn(0, pageSize);
  const allItems = [...(firstPage?.items ?? firstPage?.content ?? [])];
  const totalPages = firstPage?.totalPages ?? 1;

  if (!firstPage?.last && totalPages > 1) {
    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) =>
        fetchPageFn(index + 1, pageSize).catch(() => null)
      )
    );
    for (const pageResult of restPages) {
      if (pageResult) {
        allItems.push(...(pageResult.items ?? pageResult.content ?? []));
      }
    }
  }

  return {
    ...firstPage,
    content: allItems,
    items: allItems,
    totalElements: firstPage?.totalElements ?? allItems.length,
    empty: allItems.length === 0,
  };
}

export async function getMatchResult(paramsOrData = {}, options = {}) {
  const pageSize = options.size ?? paramsOrData?.size ?? 100;
  const sort = options.sort ?? paramsOrData?.sort;

  return fetchAllPages(
    (page, size) =>
      getRecommendedAnimals({
        page,
        size,
        sort,
      }),
    pageSize
  );
}

function parseStatusFlag(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "1" || normalized === "y" || normalized === "yes";
  }
  return false;
}

export async function getRecommendationStatus() {
  try {
    const { data } = await client.get("/api/searches/animals/recommendation/status");
    const payload =
      data && typeof data === "object" && !Array.isArray(data) && data.data && typeof data.data === "object"
        ? data.data
        : data;

    const rawFlag =
      typeof payload === "object" && payload !== null
        ? payload.isCheck ??
          payload.ischeck ??
          payload.is_check ??
          payload.isChecked ??
          payload.checked ??
          payload.check ??
          payload.completed ??
          payload.isCompleted ??
          payload.hasRecommendation ??
          payload.status ??
          payload.done ??
          false
        : payload;

    const completed = parseStatusFlag(rawFlag);
    const lastCompletedAt =
      typeof payload === "object" && payload !== null
        ? payload.lastCompletedAt ?? payload.last_completed_at ?? null
        : null;

    return {
      completed,
      lastCompletedAt,
      raw: data,
    };
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "검사 완료 여부 조회 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function saveUserAnalysis(userId, content) {
  const numericUserId = Number(userId);
  const normalizedContent = typeof content === "string" ? content.trim() : "";

  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new Error("분석 결과를 저장할 사용자 ID가 올바르지 않습니다.");
  }

  if (!normalizedContent) {
    throw new Error("저장할 AI 분석 결과 내용이 비어 있습니다.");
  }

  try {
    const { data } = await client.post(
      "/api/analyses",
      {
        userId: numericUserId,
        content: normalizedContent,
      },
      { skipAuth: true }
    );
    return data;
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      (status === 404
        ? "사용자를 찾을 수 없습니다."
        : STATUS_MESSAGES[status] ?? "AI 분석 결과 저장 중 오류가 발생했습니다.");
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function getUserAnalysis(userId) {
  const numericUserId = Number(userId);

  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new Error("조회할 사용자 ID가 올바르지 않습니다.");
  }

  try {
    const { data } = await client.get(`/api/analyses/${numericUserId}`, {
      skipAuth: true,
    });
    return data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 404) {
      return null;
    }
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "AI 분석 결과 조회 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function saveMatchResult(matchData, userId) {
  const targetData = matchData || getSavedInterviewResult();
  if (targetData) {
    setCachedMatchInfo(targetData);
    await saveRecommendedBreed(targetData);

    const targetUserId = userId ?? targetData.userId ?? targetData.user_id;
    const analysisContent = targetData.total_verdict ?? targetData.verdict ?? "";
    if (targetUserId && typeof analysisContent === "string" && analysisContent.trim()) {
      try {
        await saveUserAnalysis(targetUserId, analysisContent);
      } catch (analysisError) {
        console.warn("AI 분석 결과 서버 저장 건너뜀:", analysisError?.message);
      }
    }
  }
  return targetData;
}

const matchApi = {
  saveRecommendedBreed,
  getRecommendedAnimals,
  getRecommendationStatus,
  getMatchResult,
  saveMatchResult,
  saveUserAnalysis,
  getUserAnalysis,
  setCachedMatchInfo,
  getCachedMatchInfo,
};

export default matchApi;
