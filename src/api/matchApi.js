import client from "./client";
import * as authApi from "./authApi";
import { getSavedInterviewResult } from "./aiApi";

const STATUS_MESSAGES = {
  400: "요청 값을 확인해 주세요.",
  401: "로그인이 필요해요. 다시 로그인해 주세요.",
  403: "접근 권한이 없어요.",
  404: "매칭 정보를 찾을 수 없어요.",
  500: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
};

let cachedMatchInfo = null;
let cachedUserId = null;

export function setCachedMatchInfo(info) {
  cachedMatchInfo = info;
  if (info?.userId != null) {
    cachedUserId = info.userId;
  }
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
        if (cachedMatchInfo?.userId != null) {
          cachedUserId = cachedMatchInfo.userId;
        }
        return cachedMatchInfo;
      }
    } catch {}
  }
  return null;
}

export async function getUserId() {
  if (typeof authApi?.getUserId === "function") {
    try {
      const id = await authApi.getUserId();
      if (id != null) {
        cachedUserId = id;
        return id;
      }
    } catch (e) {
      console.warn("authApi.getUserId 조회 실패, match 직접 조회를 진행합니다:", e?.message);
    }
  } else if (typeof authApi?.getMe === "function") {
    try {
      const me = await authApi.getMe();
      if (me?.userId != null) {
        cachedUserId = me.userId;
        return me.userId;
      }
    } catch (e) {
      console.warn("authApi.getMe 조회 실패, match 직접 조회를 진행합니다:", e?.message);
    }
  }

  try {
    const { data } = await client.get("/auth/me");
    if (data?.userId != null) {
      cachedUserId = data.userId;
      return data.userId;
    }
  } catch (error) {
    console.warn("match 모듈의 직접 /auth/me 조회 실패:", error?.message);
  }

  const matchInfo = getCachedMatchInfo();
  if (matchInfo?.userId != null) {
    return matchInfo.userId;
  }

  if (cachedUserId != null) {
    return cachedUserId;
  }

  const aiResult = getSavedInterviewResult();
  const aiUserId = aiResult?.userId ?? aiResult?.user_id;
  if (aiUserId != null) {
    cachedUserId = aiUserId;
    return aiUserId;
  }

  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const interviewStored = window.sessionStorage.getItem("interview_result");
      if (interviewStored) {
        const parsed = JSON.parse(interviewStored);
        const storedUserId = parsed?.userId ?? parsed?.user_id;
        if (storedUserId != null) {
          cachedUserId = storedUserId;
          return storedUserId;
        }
      }
      const directUserId = window.sessionStorage.getItem("userId");
      if (directUserId != null && directUserId !== "") {
        cachedUserId = directUserId;
        return directUserId;
      }
    } catch {}
  }

  throw new Error("userId를 조회할 수 없습니다. 로그인 상태를 확인해 주세요.");
}

export async function resolveUserId(providedUserId) {
  if (providedUserId != null && providedUserId !== "") {
    return providedUserId;
  }
  return await getUserId();
}

export function formatMatchRequest(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("매칭 데이터가 비어 있습니다. AI 인터뷰 결과 또는 매칭 조건을 전달해 주세요.");
  }

  const breed = (raw.breed ?? raw.recommendation ?? "").toString().trim();
  const gender = (raw.gender ?? "").toString().trim();
  const minAge = Number(raw.minAge ?? raw.min_age ?? 0);
  const maxAge = Number(raw.maxAge ?? raw.max_age ?? 0);
  const minWeight = Number(raw.minWeight ?? raw.min_weight ?? 0);
  const maxWeight = Number(raw.maxWeight ?? raw.max_weight ?? 0);

  if (!breed) {
    throw new Error("추천 견종(breed) 정보가 필요합니다.");
  }
  if (!gender) {
    throw new Error("성별(gender) 정보가 필요합니다.");
  }

  return {
    breed,
    gender,
    minAge,
    maxAge,
    minWeight,
    maxWeight,
  };
}

export async function saveMatchResult(matchData, userId) {
  let targetData = matchData;
  if (!targetData) {
    targetData = getSavedInterviewResult();
  }

  if (!targetData) {
    throw new Error("저장할 매칭 동물 정보를 찾을 수 없습니다. AI 검사를 먼저 진행하거나 데이터를 전달해 주세요.");
  }

  const resolvedUserId = await resolveUserId(userId ?? targetData?.userId ?? targetData?.user_id);
  const payload = formatMatchRequest(targetData);

  try {
    const { data } = await client.post(
      `/api/v1/matches/${encodeURIComponent(resolvedUserId)}`,
      payload
    );

    setCachedMatchInfo({
      ...payload,
      userId: resolvedUserId,
      savedAt: new Date().toISOString(),
    });

    return data;
  } catch (error) {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      STATUS_MESSAGES[status] ??
      "매칭 결과 저장 중 오류가 발생했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

export async function getMatchResult(userIdOrParams, options = {}) {
  let userId;
  let queryParams = {};

  if (typeof userIdOrParams === "object" && userIdOrParams !== null) {
    userId = userIdOrParams.userId;
    queryParams = { ...userIdOrParams };
    delete queryParams.userId;
  } else {
    userId = userIdOrParams;
    queryParams = { ...options };
  }

  const resolvedUserId = await resolveUserId(userId);

  const params = {
    page: queryParams.page ?? 0,
    size: queryParams.size ?? 30,
    ...(queryParams.sort ? { sort: queryParams.sort } : {}),
  };

  try {
    const { data } = await client.get(
      `/api/v1/matches/${encodeURIComponent(resolvedUserId)}`,
      { params }
    );

    const content = Array.isArray(data?.content) ? data.content : [];
    return {
      ...data,
      content,
      items: content,
      page: data?.number ?? params.page,
      size: data?.size ?? params.size,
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
      "매칭 유기동물 목록을 불러오지 못했습니다.";
    const err = new Error(message);
    err.status = status;
    err.response = error.response;
    throw err;
  }
}

const matchApi = {
  getUserId,
  resolveUserId,
  saveMatchResult,
  getMatchResult,
  formatMatchRequest,
  setCachedMatchInfo,
  getCachedMatchInfo,
};

export default matchApi;
