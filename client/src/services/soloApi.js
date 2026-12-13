import { apiRequest } from './apiClient.js';

export const soloApi = {
  start: (payload) =>
    apiRequest('/solo', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

