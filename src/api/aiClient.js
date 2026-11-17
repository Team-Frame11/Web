import axios from "axios";

const aiClient = axios.create({
  baseURL: import.meta.env.VITE_API_AI_URL?.trim() || "https://ai.dgsw-ix.com",
  timeout: 60000,
});

export default aiClient;
