import client from "./client";
import { tokenStore } from "../auth/tokenStore";

export async function login(credentials) {
  const { data } = await client.post("/auth/login", credentials, {
    skipAuth: true,
  });

  if (
    typeof data?.accessToken !== "string" ||
    !data.accessToken.trim()
  ) {
    throw new Error("로그인 응답에 access token이 없습니다.");
  }

  tokenStore.set(data.accessToken);
  try {
    const userInfo = data.user ?? await getMe();
    if (typeof userInfo === "number" && Number.isFinite(userInfo)) {
      return { id: userInfo };
    }
    if (!userInfo || typeof userInfo !== "object" || Array.isArray(userInfo)) {
      throw new Error("로그인한 사용자 정보를 가져오지 못했습니다.");
    }
    return userInfo;
  } catch (error) {
    tokenStore.clear();
    throw error;
  }
}

export async function signup(userInfo) {
  const { data } = await client.post("/auth/signup", userInfo, {
    skipAuth: true,
  });

  return data;
}

export async function logout() {
  // POST /auth/logout: 서버에서 리프레시 쿠키를 만료 처리합니다.
  await client.post("/auth/logout");

  // 서버 로그아웃에 성공한 뒤 브라우저 메모리의 액세스 토큰도 제거합니다.
  tokenStore.clear();
}

export async function getMe() {
  const { data } = await client.get("/auth/me");
  return data;
}
