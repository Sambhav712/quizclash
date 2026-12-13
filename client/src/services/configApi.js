import { apiRequest } from './apiClient.js';

export const configApi = {
  getPublicConfig: () => apiRequest('/config', {}, false),
};

