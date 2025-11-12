import axios from 'axios';

const DEFAULT_API_BASE_URL = 'https://lostfoundbackend-production.up.railway.app';

const resolveApiBaseUrl = () => {
  const env = typeof process !== 'undefined' && process.env ? process.env : {};

  if (env.VITE_API_BASE_URL) {
    return env.VITE_API_BASE_URL;
  }

  if (env.REACT_APP_BACKEND_URL) {
    return env.REACT_APP_BACKEND_URL;
  }

  try {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) {
      return import.meta.env.VITE_API_BASE_URL;
    }
  } catch {
    // ignore runtime errors when import.meta is unavailable
  }

  return DEFAULT_API_BASE_URL;
};

export const API_BASE_URL = resolveApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export default apiClient;

