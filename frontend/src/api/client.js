import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// --------------------------------------------------
// Normalize backend errors
// Prevent React from receiving/rendering objects like:
// { code: "...", message: "..." }
// --------------------------------------------------
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const data = error?.response?.data;

    if (data?.error !== undefined) {
      if (typeof data.error === "object" && data.error !== null) {
        data.error =
          data.error.message ||
          data.error.code ||
          JSON.stringify(data.error);
      }
    }

    if (
      data?.message !== undefined &&
      typeof data.message === "object" &&
      data.message !== null
    ) {
      data.message =
        data.message.message ||
        data.message.code ||
        JSON.stringify(data.message);
    }

    return Promise.reject(error);
  }
);

// --------------------------------------------------
// Project Planner
// --------------------------------------------------
export const Planner = {
  create: (payload) =>
    api.post("/projects", payload).then((r) => r.data),

  get: (id) =>
    api.get(`/projects/${id}`).then((r) => r.data),

  updateSteps: (id, steps) =>
    api
      .put(`/projects/${id}/steps`, { steps })
      .then((r) => r.data),
};

// --------------------------------------------------
// Learning Mode
// --------------------------------------------------
export const Learning = {
  ask: (projectId, question, stepId) =>
    api
      .post(`/learning/${projectId}/ask`, {
        question,
        stepId,
      })
      .then((r) => r.data),
};

// --------------------------------------------------
// Build Mode
// --------------------------------------------------
export const Build = {
  generate: (projectId, prompt, stepId) =>
    api
      .post(`/build/${projectId}/generate`, {
        prompt,
        stepId,
      })
      .then((r) => r.data),

  completeStep: (projectId, stepId) =>
    api
      .post(`/build/${projectId}/steps/${stepId}/complete`)
      .then((r) => r.data),
};

// --------------------------------------------------
// Debug Mode
// --------------------------------------------------
export const Debug = {
  diagnose: (projectId, errorText, codeSnippet, stepId) =>
    api
      .post(`/debug/${projectId}/diagnose`, {
        errorText,
        codeSnippet,
        stepId,
      })
      .then((r) => r.data),
};

// --------------------------------------------------
// Quiz Mode
// --------------------------------------------------
export const Quiz = {
  generate: (projectId, stepId, numQuestions) =>
    api
      .post(`/quiz/${projectId}/generate`, {
        stepId,
        numQuestions,
      })
      .then((r) => r.data),

  submit: (projectId, stepId, answers, correctAnswers) =>
    api
      .post(`/quiz/${projectId}/submit`, {
        stepId,
        answers,
        correctAnswers,
      })
      .then((r) => r.data),
};

// --------------------------------------------------
// Progress
// --------------------------------------------------
export const Progress = {
  get: (projectId) =>
    api.get(`/progress/${projectId}`).then((r) => r.data),
};

export default api;