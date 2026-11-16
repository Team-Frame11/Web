import client from "./client";
import { allowSessionRestore, rememberLogout } from "../auth/sessionPreference";
import { tokenStore } from "../auth/tokenStore";

export async function login(credentials) {
  const { data } = await client.post("/api/auth/login", credentials, {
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
    // 로그인 응답의 user에는 PK만 있을 수 있으므로 프로필은 항상 /api/auth/me에서 조회합니다.
    const user = await getMe();
    allowSessionRestore();
    return user;
  } catch (error) {
    tokenStore.clear();
    throw error;
  }
}

export async function signup(userInfo) {
  const { data } = await client.post("/api/auth/signup", userInfo, {
    skipAuth: true,
  });

  return data;
}

export async function requestEmailVerification(email) {
  const { data } = await client.post("/api/auth/email/verification/request", { email }, {
    skipAuth: true,
  });
  return data;
}

export async function confirmEmailVerification({ email, code }) {
  const { data } = await client.post("/api/auth/email/verification/confirm", { email, code }, {
    skipAuth: true,
  });
  // 이 값이 실제 문자열인지 화면에서 확인한 뒤에만 인증 완료로 처리합니다.
  return data?.verificationToken;
}

export async function logout() {
  // POST /api/auth/logout: 서버에서 리프레시 쿠키를 만료 처리합니다.
  await client.post("/api/auth/logout");

  // 성공한 로그아웃은 새로고침 후에도 기억하고 자동 재발급을 막습니다.
  rememberLogout();

  // 서버 로그아웃에 성공한 뒤 브라우저 메모리의 액세스 토큰도 제거합니다.
  tokenStore.clear();
}

// 공통 client가 인증 토큰을 첨부하여 로그인한 사용자의 비밀번호를 변경합니다.
export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await client.patch("/api/auth/password", { currentPassword, newPassword });
  return data;
}

export async function requestPasswordReset(email) {
  const { data } = await client.post("/api/auth/password/reset/request", { email }, { skipAuth: true });
  return data;
}

export async function resetPassword({ token, newPassword }) {
  const { data } = await client.post("/api/auth/password/reset", { token, newPassword }, { skipAuth: true });
  return data;
}

export async function getMe() {
  const { data } = await client.get("/api/auth/me");
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("사용자 정보 응답 형식을 확인해 주세요. (/api/auth/me)");
  }

  const missingFields = ["name", "username", "email"].filter(
    (field) => typeof data[field] !== "string" || !data[field].trim(),
  );
  if (data.userId == null) missingFields.unshift("userId");
  if (missingFields.length) {
    throw new Error(`사용자 정보 응답에 ${missingFields.join(", ")} 값이 없습니다. (/api/auth/me)`);
  }
  return data;
}

// 현재 로그인한 사용자의 userId를 반환합니다.
export async function getUserId() {
  const user = await getMe();
  return user?.userId;
}
