import { apiRequest } from './apiClient.js';

export const wrongQuestionApi = {
  list: (status) =>
    apiRequest(status ? `/wrong-questions?status=${encodeURIComponent(status)}` : '/wrong-questions'),

  markMastered: (id) =>
    apiRequest(`/wrong-questions/${id}/master`, {
      method: 'POST',
    }),

  getVariation: (id, difficultyMode = 'same') =>
    apiRequest(`/wrong-questions/${id}/variation`, {
      method: 'POST',
      body: JSON.stringify({ difficultyMode }),
    }),
};

