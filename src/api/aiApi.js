import aiClient from "./aiClient.js";

export async function getFirstQuestion(params) {
  const payload =
    typeof params === "string"
      ? { assessment_id: params }
      : {
          assessment_id: params?.assessment_id ?? params?.assessmentId,
          ...(params?.answers ? { answers: params.answers } : {}),
          ...(params?.profile !== undefined ? { profile: params.profile } : {}),
        };

  const { data } = await aiClient.post("/api/ai/interview/questions/first", payload);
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

  const { data } = await aiClient.post("/api/ai/interview/questions/follow-up", payload);
  return data;
}

export async function getInterviewResult(params) {
  const payload =
    typeof params === "string"
      ? { assessment_id: params }
      : {
          assessment_id: params?.assessment_id ?? params?.assessmentId,
        };

  const { data } = await aiClient.post("/api/ai/interview/result", payload);
  return data;
}

export async function analyzeBreed(params) {
  const payload = Array.isArray(params) ? { breeds: params } : params;
  const { data } = await aiClient.post("/api/ai/breed/analyze", payload);
  return data;
}

const aiApi = {
  getFirstQuestion,
  getFollowUpQuestion,
  getInterviewResult,
  analyzeBreed,
};

export default aiApi;
