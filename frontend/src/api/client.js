import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const Planner = {
  create: (payload) => api.post("/projects", payload).then((r) => r.data),
  get: (id) => api.get(`/projects/${id}`).then((r) => r.data),
  updateSteps: (id, steps) =>
    api.put(`/projects/${id}/steps`, { steps }).then((r) => r.data),
};

export const Learning = {
  ask: (projectId, question, stepId) =>
    api
      .post(`/learning/${projectId}/ask`, { question, stepId })
      .then((r) => r.data),
};

export const Build = {
  generate: (projectId, prompt, stepId) =>
    api
      .post(`/build/${projectId}/generate`, { prompt, stepId })
      .then((r) => r.data),
  completeStep: (projectId, stepId) =>
    api.post(`/build/${projectId}/steps/${stepId}/complete`).then((r) => r.data),
};

export const Debug = {
  diagnose: (projectId, errorText, codeSnippet, stepId) =>
    api
      .post(`/debug/${projectId}/diagnose`, { errorText, codeSnippet, stepId })
      .then((r) => r.data),
};

export const Quiz = {
  generate: (projectId, stepId, numQuestions) =>
    api
      .post(`/quiz/${projectId}/generate`, { stepId, numQuestions })
      .then((r) => r.data),
  submit: (projectId, stepId, answers, correctAnswers) =>
    api
      .post(`/quiz/${projectId}/submit`, { stepId, answers, correctAnswers })
      .then((r) => r.data),
};

export const Progress = {
  get: (projectId) => api.get(`/progress/${projectId}`).then((r) => r.data),
};

export default api;
