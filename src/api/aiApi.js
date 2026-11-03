import axios from "axios";

const AI_URL = (
  import.meta.env.VITE_API_AI_URL ||
  "https://snowflake-reputably-dreamland.ngrok-free.dev/api/v1/ai"
).replace(/\/+$/, "");

const aiClient = axios.create({
  baseURL: AI_URL,
  withCredentials: false,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

export async function getFirstQuestion(params) {
  let payload;

  if (typeof params === "string") {
    payload = { assessment_id: params };
  } else {
    payload = {
      assessment_id: params?.assessment_id ?? params?.assessmentId,
      ...(params?.answers ? { answers: params.answers } : {}),
      ...(params?.profile !== undefined ? { profile: params.profile } : {}),
    };
  }

  const { data } = await aiClient.post("/interview/questions/first", payload);

  return data;
}

export async function getFollowUpQuestion(arg1, arg2, arg3) {
  let payload;

  if (typeof arg1 === "object" && arg1 !== null) {
    const previousTurns =
      arg1.previous_turns !== undefined
        ? arg1.previous_turns
        : arg1.previousTurns;

    payload = {
      assessment_id: arg1.assessment_id ?? arg1.assessmentId,
      answer: arg1.answer ?? null,
      ...(previousTurns !== undefined ? { previous_turns: previousTurns } : {}),
    };
  } else {
    payload = {
      assessment_id: arg1,
      answer: arg2 ?? null,
      ...(arg3 !== undefined ? { previous_turns: arg3 } : {}),
    };
  }

  const { data } = await aiClient.post(
    "/interview/questions/follow-up",
    payload
  );

  return data;
}

export async function getInterviewResult(params) {
  const payload =
    typeof params === "string"
      ? { assessment_id: params }
      : {
          assessment_id: params?.assessment_id ?? params?.assessmentId,
        };

  const { data } = await aiClient.post("/interview/result", payload);

  return data;
}

export async function analyzeBreed(params) {
  const payload = Array.isArray(params) ? { breeds: params } : params;

  const { data } = await aiClient.post("/breed/analyze", payload);

  return data;
}

export const fetchFirstQuestion = getFirstQuestion;
export const sendFollowUpAnswer = getFollowUpQuestion;
export const fetchInterviewResult = getInterviewResult;

const aiApi = {
  getFirstQuestion,
  getFollowUpQuestion,
  getInterviewResult,
  analyzeBreed,
  fetchFirstQuestion,
  sendFollowUpAnswer,
  fetchInterviewResult,
};

export default aiApi;
