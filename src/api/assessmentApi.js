import axios from "axios";
import { tokenStore } from "../auth/tokenStore.js";

const ASSESSMENT_BASE_URL =
  import.meta.env?.VITE_ASSESSMENT_API_URL ||
  import.meta.env?.VITE_API_BASE_URL ||
  "https://snowflake-reputably-dreamland.ngrok-free.dev";

const assessmentClient = axios.create({
  baseURL: ASSESSMENT_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420",
  },
});

assessmentClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function formatAssessmentPayload(answers, options = {}) {
  return {
    applicant_id: options.applicant_id ?? null,
    session_id: options.session_id ?? null,
    neo: {
      responsibility: Number(answers[1] ?? 3),
      planning: Number(answers[2] ?? 3),
      emotionalStability: Number(answers[3] ?? 3),
      empathy: Number(answers[4] ?? 3),
      adaptability: Number(answers[5] ?? 3),
    },
    pref: {
      sheddingTolerance: Number(answers[6] ?? 3),
      activityPreference: Number(answers[7] ?? 3),
      noiseSensitivity: Number(answers[8] ?? 3),
      affectionStyle: Number(answers[9] ?? 2),
      livingSpace: Number(answers[10] ?? 2),
      preferredSize: Number(answers[11] ?? 2),
    },
    anger: {
      impulseControl: Number(answers[12] ?? 3),
      selfControl: Number(answers[13] ?? 3),
      emotionControl: Number(answers[14] ?? 3),
      stressManagement: Number(answers[15] ?? 3),
      frustrationTolerance: Number(answers[16] ?? 3),
    },
    pclr: {
      empathy: Number(answers[17] ?? 1),
      respectForLife: Number(answers[18] ?? 1),
      selfControl: Number(answers[19] ?? 1),
      commitment: Number(answers[20] ?? 1),
      responsibility: Number(answers[21] ?? 1),
    },
    ...(options.profile ? { profile: options.profile } : {}),
  };
}

/**
 * @param {Object} data - surveyData의 answers 맵({ [id]: value }) 또는 완성된 payload 객체
 * @param {Object} [options] - applicant_id, session_id 등 추가 옵션
 * @returns {Promise<{ neo: number, anger: number, pclr: number, pref: number, total: boolean, session_id: string, assessment_id: string }>}
 */
export async function createAssessment(data, options = {}) {
  const isPreFormatted = data && data.neo && data.pref && data.anger && data.pclr;
  const payload = isPreFormatted ? data : formatAssessmentPayload(data, options);

  const response = await assessmentClient.post("/api/v1/assessment", payload);
  return response.data;
}

export const submitAssessment = createAssessment;
export default assessmentClient;
