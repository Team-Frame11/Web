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

  const currentToken = tokenStore.get();
  if (config.optionalAuth && !currentToken) return config;

  const token = currentToken || (await refreshAccessToken());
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
      const currentToken = tokenStore.get();
      const token =
        currentToken &&
        originalRequest.headers.get("Authorization") !== `Bearer ${currentToken}`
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
