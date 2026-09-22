import axios from "axios";
import { tokenStore } from "./tokenStore";

const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

let refreshPromise = null;

export function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = refreshClient
    .post("/auth/refresh")
    .then(({ data }) => {
      const accessToken = data?.accessToken;

      if (typeof accessToken !== "string" || !accessToken.trim()) {
        throw new Error("재발급 응답에 access token이 없습니다.");
      }

      tokenStore.set(accessToken);
      return accessToken;
    })
    .catch((error) => {
      // 서버가 재발급 자격이 없다고 응답한 경우
      if (error.response?.status === 401) {
        tokenStore.clear();
      }
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}