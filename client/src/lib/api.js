import axios from 'axios';

export const storage = {
  getUserToken: () => localStorage.getItem('meoda_token'),
  setUserToken: (token) => token ? localStorage.setItem('meoda_token', token) : localStorage.removeItem('meoda_token'),
  getAdminToken: () => localStorage.getItem('meoda_admin_token'),
  setAdminToken: (token) => token ? localStorage.setItem('meoda_admin_token', token) : localStorage.removeItem('meoda_admin_token'),
};

const api = axios.create({
  baseURL: '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const isAdmin = config.url?.startsWith('/admin');
  const token = isAdmin ? storage.getAdminToken() : storage.getUserToken();
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAdmin = error.config?.url?.startsWith('/admin');
    if (status === 401) {
      if (isAdmin) {
        storage.setAdminToken(null);
        window.dispatchEvent(new CustomEvent('admin:expired'));
      } else if (storage.getUserToken()) {
        storage.setUserToken(null);
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data?.details?.length) return data.details[0].message || data.message || fallback;
  return data?.message || error?.message || fallback;
}

export default api;
