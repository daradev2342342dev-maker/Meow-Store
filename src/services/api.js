import axios from 'axios';

export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'https://meowapi.onrender.com').replace(/\/+$/, '');
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || BACKEND_URL + '/api').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ---------------------------------------------------------------------------
// Global request activity tracking (powers the top loading bar).
// Any component can subscribe to know how many requests are in flight.
// ---------------------------------------------------------------------------
let activeRequests = 0;
const activityListeners = new Set();

const notifyActivity = () => {
  for (const listener of activityListeners) {
    try {
      listener(activeRequests);
    } catch {
      // keep other listeners alive
    }
  }
};

const beginRequest = () => {
  activeRequests += 1;
  notifyActivity();
};

const endRequest = () => {
  activeRequests = Math.max(0, activeRequests - 1);
  notifyActivity();
};

export const subscribeToApiActivity = (listener) => {
  activityListeners.add(listener);
  listener(activeRequests);
  return () => activityListeners.delete(listener);
};

// Automatic JWT token header injection
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('daratopup_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    beginRequest();
    return config;
  },
  (error) => {
    endRequest();
    return Promise.reject(error);
  }
);

// Response interceptor with auto 401 handling
api.interceptors.response.use(
  (response) => {
    endRequest();
    return response;
  },
  (error) => {
    endRequest();
    const sent = error.config?.headers?.Authorization?.match(/^Bearer (.+)$/)?.[1];
    const reason = error.response?.data?.error;
    if (error.response?.status === 401 && sent && sent === localStorage.getItem('daratopup_token') &&
        ['INVALID_TOKEN', 'SESSION_REVOKED', 'SESSION_EXPIRED', 'GOOGLE_REQUIRED', 'UNAUTHORIZED'].includes(reason)) {
      localStorage.removeItem('daratopup_token');
      localStorage.removeItem('daratopup_user');
      window.dispatchEvent(new Event('store-session-ended'));
    }
    return Promise.reject(error);
  }
);

export default api;
