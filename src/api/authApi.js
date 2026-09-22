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
  return data.user;
}

export async function signup(userInfo) {
  const { data } = await client.post("/auth/signup", userInfo, {
    skipAuth: true,
  });

  return data;
}

export async function logout() {
  await client.post("/auth/logout");
  tokenStore.clear();
}

export async function getMe() {
  const { data } = await client.get("/auth/me");
  return data;
}