import axios from "axios";
import { tokenStore } from "../auth/tokenStore";
import { refreshAccessToken } from "../auth/refreshToken";
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
  headers: {
    "ngrok-skip-browser-warning": "1",
  },
});
client.interceptors.request.use(async (config) => {
  if (config.skipAuth) return config;

  // 새로고침 등으로 메모리의 토큰이 없으면 재발급 후 요청합니다.
  // 재발급 실패 시 인증 요청을 토큰 없이 보내지 않습니다.
  const token = tokenStore.get() || await refreshAccessToken();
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
      originalRequest.skipAuth
    ) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    try {
      const token = await refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${token}`;

      return client(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
export default client;
