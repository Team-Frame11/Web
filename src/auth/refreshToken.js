import axios from "axios";
import { isExplicitlyLoggedOut } from "./sessionPreference";
import { tokenStore } from "./tokenStore";

let refreshPromise = null;

export function refreshAccessToken() {
  if (isExplicitlyLoggedOut()) {
    return Promise.reject(new Error("로그아웃한 상태입니다. 다시 로그인해 주세요."));
  }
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
    .post("/api/auth/refresh")
    .then(({ data }) => {
      if (isExplicitlyLoggedOut()) {
        throw new Error("로그아웃한 상태입니다. 다시 로그인해 주세요.");
      }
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
