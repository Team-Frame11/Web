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

/**
 * AI 인터뷰 결과 또는 전달받은 정보로부터 다중 검색 파라미터를 생성합니다.
 * 값이 존재하는 항목만 유연하게 query param으로 구성합니다.
 */
export function buildSearchParams(raw = {}) {
  if (!raw || typeof raw !== "object") return {};

  const params = {};

  // 1. 품종 (recommendation 또는 breed)
  const breed = (raw.breed ?? raw.recommendation ?? "").toString().trim();
  if (breed && breed !== "없음" && breed !== "null" && breed !== "undefined") {
    params.breed = breed.replace(/^\[.*?\]\s*/, "");
  }

  // 2. 성별
  const gender = (raw.gender ?? "").toString().trim();
  if (gender && gender !== "null" && gender !== "undefined") {
    params.gender = gender;
  }

  // 3. 나이 범위 (minAge, maxAge / min_age, max_age)
  const minAge = raw.minAge ?? raw.min_age;
  if (minAge !== undefined && minAge !== null && minAge !== "" && !Number.isNaN(Number(minAge))) {
    params.minAge = Math.floor(Number(minAge));
  }

  const maxAge = raw.maxAge ?? raw.max_age;
  if (maxAge !== undefined && maxAge !== null && maxAge !== "" && !Number.isNaN(Number(maxAge))) {
    params.maxAge = Math.floor(Number(maxAge));
  }

  // 4. 몸무게 범위 (minWeight, maxWeight / min_weight, max_weight)
  const minWeight = raw.minWeight ?? raw.min_weight;
  if (minWeight !== undefined && minWeight !== null && minWeight !== "" && !Number.isNaN(Number(minWeight))) {
    params.minWeight = Number(minWeight);
  }

  const maxWeight = raw.maxWeight ?? raw.max_weight;
  if (maxWeight !== undefined && maxWeight !== null && maxWeight !== "" && !Number.isNaN(Number(maxWeight))) {
    params.maxWeight = Number(maxWeight);
  }

  // 5. 기타 선택적 필터 (기관, 보호센터, 상태, 페이징 등)
  if (raw.organ) params.organ = String(raw.organ).trim();
  if (raw.center) params.center = String(raw.center).trim();
  if (raw.state) params.state = String(raw.state).trim();

  if (raw.page !== undefined && !Number.isNaN(Number(raw.page))) {
    params.page = Number(raw.page);
  }
  if (raw.size !== undefined && !Number.isNaN(Number(raw.size))) {
    params.size = Number(raw.size);
  }
  if (raw.sort) {
    params.sort = raw.sort;
  }

  return params;
}

export async function searchAnimals(filterParams = {}, options = {}) {
  const queryParams = {
    ...buildSearchParams(filterParams),
    page: filterParams.page ?? options.page ?? 0,
    size: filterParams.size ?? options.size ?? 30,
    ...(filterParams.sort ? { sort: filterParams.sort } : {}),
  };

  try {
    const { data } = await client.get("/api/searches/animals", {
      params: queryParams,
    });

    const content = Array.isArray(data?.content) ? data.content : [];
    return {
      ...data,
      content,
      items: content,
      page: data?.number ?? queryParams.page,
      size: data?.size ?? queryParams.size,
      totalElements: data?.totalElements ?? content.length,
      totalPages: data?.totalPages ?? 1,
      first: data?.first ?? true,
      last: data?.last ?? true,
      empty: data?.empty ?? (content.length === 0),
    };
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "유기동물 다중 조건 검색 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function getAnimalDetail(animalId) {
  if (!animalId) throw new Error("animalId가 필요합니다.");
  const { data } = await client.get(`/api/searches/animals/${encodeURIComponent(animalId)}`);
  return data;
}

export async function getDogBreeds() {
  const { data } = await client.get("/api/searches/animals/breeds");
  return data;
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

export async function getMatchResult(paramsOrData, options = {}) {
  let targetData = paramsOrData;

  if (
    !targetData ||
    typeof targetData !== "object" ||
    (typeof targetData === "object" && Object.keys(targetData).length === 1 && targetData.userId)
  ) {
    targetData = getSavedInterviewResult() || getCachedMatchInfo() || {};
  }

  const searchParams = {
    ...targetData,
    ...(typeof paramsOrData === "object" ? paramsOrData : {}),
    ...options,
  };

  const pageSize = searchParams.size ?? 100;
  const rawBreed = (searchParams.breed ?? searchParams.recommendation ?? "")
    .toString()
    .trim()
    .replace(/^\[.*?\]\s*/, "");
  const hasBreed = Boolean(
    rawBreed && rawBreed !== "없음" && rawBreed !== "null" && rawBreed !== "undefined"
  );

  let result = { content: [], items: [], totalElements: 0, empty: true };

  if (hasBreed) {
    try {
      result = await fetchAllPages(
        (page, size) => searchAnimals({ ...searchParams, breed: rawBreed, page, size }),
        pageSize
      );
    } catch {
      result = { content: [], items: [], totalElements: 0, empty: true };
    }

    if (result.empty || result.items.length === 0) {
      try {
        const fallbackResult = await fetchAllPages(
          (page, size) => searchAnimals({ breed: rawBreed, page, size }),
          pageSize
        );
        if (fallbackResult?.items?.length > 0) {
          result = fallbackResult;
        }
      } catch {
      }
    }
  }

  if (result.empty || result.items.length === 0) {
    try {
      const recommendedResult = await fetchAllPages(
        (page, size) =>
          getRecommendedAnimals({
            page,
            size,
            sort: searchParams.sort,
          }),
        pageSize
      );
      if (recommendedResult?.items?.length > 0) {
        result = recommendedResult;
      }
    } catch {
    }
  }

  return result;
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
    return {
      completed,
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

export async function saveMatchResult(matchData) {
  const targetData = matchData || getSavedInterviewResult();
  if (targetData) {
    setCachedMatchInfo(targetData);
    await saveRecommendedBreed(targetData);
  }
  return targetData;
}

const matchApi = {
  buildSearchParams,
  searchAnimals,
  getAnimalDetail,
  getDogBreeds,
  saveRecommendedBreed,
  getRecommendedAnimals,
  getRecommendationStatus,
  getMatchResult,
  saveMatchResult,
  setCachedMatchInfo,
  getCachedMatchInfo,
};

export default matchApi;
