import axios from "axios";
import { tokenStore } from "../auth/tokenStore";
import { refreshAccessToken } from "../auth/refreshToken";


const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
  headers: {
    "ngrok-skip-browser-warning": "1",
    "X-Requested-With": "XMLHttpRequest",
  },
});


client.interceptors.request.use(async (config) => {
  if (config.skipAuth) return config;

  // 공개 조회도 로그인한 사용자의 토큰은 첨부합니다. 비로그인이면 재발급 없이 조회합니다.
  const currentToken = tokenStore.get();
  if (config.optionalAuth && !currentToken) return config;

  // 새로고침 등으로 메모리의 토큰이 없으면 재발급 후 요청합니다.
  // 재발급 실패 시 인증 요청을 토큰 없이 보내지 않습니다.
  const token = currentToken || await refreshAccessToken();
  config.headers.set("Authorization", `Bearer ${token}`);

  return config;
});


client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.skipAuth ||
      (originalRequest.optionalAuth && !originalRequest.headers.get("Authorization"))
    ) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    try {
      // 다른 요청이 이미 갱신한 토큰이 있다면 쿠키를 다시 재발급하지 않고 재사용합니다.
      const currentToken = tokenStore.get();
      const token = currentToken && originalRequest.headers.get("Authorization") !== `Bearer ${currentToken}`
        ? currentToken
        : await refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${token}`;

      return client(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
export default client;
