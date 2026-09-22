import axios from "axios";
import { tokenStore } from "../auth/tokenStore";
import { refreshAccessToken } from "../auth/refreshToken";
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});
client.interceptors.request.use((config) => {
  const token = tokenStore.get();

  if (token && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${token}`;
  }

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