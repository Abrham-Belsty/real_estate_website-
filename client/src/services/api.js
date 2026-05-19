import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];
let _logoutFlag = false; // set to true during logout to stop refresh loop

export const setLogoutFlag = (val) => { _logoutFlag = val; };

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  res => res,
  async err => {
    const originalRequest = err.config;

    // Don't retry if we're logging out, or it's already a retry, or it's the refresh endpoint
    if (
      _logoutFlag ||
      err.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/login')
    ) {
      return Promise.reject(err);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(token => {
        originalRequest.headers['Authorization'] = `Bearer ${token}`;
        return api(originalRequest);
      }).catch(e => Promise.reject(e));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const res = await api.post('/auth/refresh');
      const { accessToken } = res.data;
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      processQueue(null, accessToken);
      originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      // Refresh failed — clear auth state
      delete api.defaults.headers.common['Authorization'];
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
