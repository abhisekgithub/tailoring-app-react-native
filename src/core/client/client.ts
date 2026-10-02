import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import APP_CONFIG from 'const/appConfig';

let AUTH_TOKEN: string | null = null;
let logoutHandler: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  AUTH_TOKEN = token || null;
};

/** @deprecated use setAuthToken */
export const setAuthTokn = setAuthToken;

export const setLogoutHandler = (handler: (() => void) | null) => {
  logoutHandler = handler;
};

/** @deprecated use setLogoutHandler */
export const setLogoutHanler = setLogoutHandler;

const api = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 30000,
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (AUTH_TOKEN) {
      config.headers.Authorization = `Bearer ${AUTH_TOKEN}`;
    }
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError) => {
    if (error.response?.status === 401 && logoutHandler) {
      logoutHandler();
    }
    return Promise.reject(error);
  },
);

export default api;
