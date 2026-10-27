import axios from "axios";
import { tokenStore } from "./tokenStore";

let refreshPromise = null;

export function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const versionAtStart = tokenStore.getVersion();
  refreshPromise = axios
    .create({
      baseURL: import.meta.env.VITE_API_BASE_URL,
      withCredentials: true,
      timeout: 10000,
      headers: {
        "ngrok-skip-browser-warning": "1",
        "X-Requested-With": "XMLHttpRequest",
      },
    })
    .post("/auth/refresh")
    .then(({ data }) => {
      // 재발급을 기다리는 동안 새 로그인·로그아웃이 있었다면 이전 토큰을 덮어쓰지 않습니다.
      if (versionAtStart !== tokenStore.getVersion()) {
        const currentToken = tokenStore.get();
        if (currentToken) return currentToken;
        throw new Error("로그인 상태가 변경되었습니다. 다시 로그인해 주세요.");
      }
      const accessToken = data?.accessToken;

      if (typeof accessToken !== "string" || !accessToken.trim()) {
        throw new Error("재발급 응답에 access token이 없습니다.");
      }

      tokenStore.set(accessToken);
      return accessToken;
    })
    .catch((error) => {
      // 서버가 재발급 자격이 없다고 응답한 경우
      if (versionAtStart !== tokenStore.getVersion() && tokenStore.get()) {
        return tokenStore.get();
      }
      if (error.response?.status === 401 && versionAtStart === tokenStore.getVersion()) {
        tokenStore.clear();
      }
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}
