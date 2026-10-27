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
    // 로그인 응답의 user에는 PK만 있을 수 있으므로 프로필은 항상 /auth/me에서 조회합니다.
    return await getMe();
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
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("사용자 정보 응답 형식을 확인해 주세요. (/auth/me)");
  }

  const missingFields = ["name", "username", "email"].filter(
    (field) => typeof data[field] !== "string" || !data[field].trim(),
  );
  if (data.userId == null) missingFields.unshift("userId");
  if (missingFields.length) {
    throw new Error(`사용자 정보 응답에 ${missingFields.join(", ")} 값이 없습니다. (/auth/me)`);
  }
  return data;
}
