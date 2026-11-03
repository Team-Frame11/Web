import client from "./client";

const AI_URL = import.meta.env.VITE_API_AI_URL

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

  const { data } = await client.post(
    `${AI_URL}/interview/questions/first`,
    payload,
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    }
  );

  return data;
}

export async function getFollowUpQuestion(arg1, arg2, arg3) {
  let payload;

  if (typeof arg1 === "object" && arg1 !== null) {
    payload = {
      assessment_id: arg1.assessment_id ?? arg1.assessmentId,
      answer: arg1.answer ?? null,
      ...(arg1.previous_turns !== undefined
        ? { previous_turns: arg1.previous_turns }
        : arg1.previousTurns !== undefined
        ? { previous_turns: arg1.previousTurns }
        : {}),
    };
  } else {
    payload = {
      assessment_id: arg1,
      answer: arg2 ?? null,
      ...(arg3 !== undefined ? { previous_turns: arg3 } : {}),
    };
  }

  const { data } = await client.post(
    `${BASE_URL}/interview/questions/follow-up`,
    payload,
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    }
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

  const { data } = await client.post(`${AI_URL}/interview/result`, payload, {
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

  return data;
}

export async function analyzeBreed(params) {
  const payload = Array.isArray(params) ? { breeds: params } : params;

  const { data } = await client.post(`${AI_URL}/breed/analyze`, payload, {
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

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
