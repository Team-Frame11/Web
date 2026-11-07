import axios from "axios";
import client from "./client";

const BASE_URL = import.meta.env.VITE_API_AI_URL;

const aiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
  timeout: 60000,
});

export async function getFirstQuestion(params) {
  const payload =
    typeof params === "string"
      ? { assessment_id: params }
      : {
          assessment_id: params?.assessment_id ?? params?.assessmentId,
          ...(params?.answers ? { answers: params.answers } : {}),
          ...(params?.profile !== undefined ? { profile: params.profile } : {}),
        };

  const { data } = await aiClient.post("/api/v1/ai/interview/questions/first", payload);
  return data;
}

export async function getFollowUpQuestion(params, answer, previousTurns) {
  let payload;

  if (typeof params === "object" && params !== null) {
    payload = {
      assessment_id: params.assessment_id ?? params.assessmentId,
      answer: params.answer ?? null,
      ...(params.previous_turns ?? params.previousTurns !== undefined
        ? { previous_turns: params.previous_turns ?? params.previousTurns }
        : {}),
    };
  } else {
    payload = {
      assessment_id: params,
      answer: answer ?? null,
      ...(previousTurns !== undefined ? { previous_turns: previousTurns } : {}),
    };
  }

  const { data } = await aiClient.post("/api/v1/ai/interview/questions/follow-up", payload);
  return data;
}

export async function getInterviewResult(params) {
  const payload =
    typeof params === "string"
      ? { assessment_id: params }
      : {
          assessment_id: params?.assessment_id ?? params?.assessmentId,
        };

  const { data } = await aiClient.post("/api/v1/ai/interview/result", payload);
  return data;
}

export async function analyzeBreed(params) {
  const payload = Array.isArray(params) ? { breeds: params } : params;
  const { data } = await aiClient.post("/api/v1/ai/breed/analyze", payload);
  return data;
}

export async function sendRecommendationToServer(recommendationData) {
  const { data } = await client.post("/api/v1/recommendation", recommendationData);
  return data;
}

const aiApi = {
  getFirstQuestion,
  getFollowUpQuestion,
  getInterviewResult,
  analyzeBreed,
  sendRecommendationToServer,
};

export default aiApi;
