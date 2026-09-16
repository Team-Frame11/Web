import axios from "axios";
import { tokenStore } from "../auth/tokenStore.js";

const client = axios.create({
  baseURL: "/api",
});

client.interceptors.request.use((config) => {
  const token = tokenStore.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default client;