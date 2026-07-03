import axios, { type AxiosError } from 'axios';

// BASE URL из .env — в Vite переменные должны начинаться с VITE_
// Создай файл .env в корне проекта:
//   VITE_API_URL=https://diplomwork-1-id4g.onrender.com
export const BASE_URL = import.meta.env.VITE_API_URL as string;

// ─── Axios instance ───────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: вставляем JWT в каждый запрос ──────────────────────
// Bearer-схема: Authorization: Bearer <access_token>
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor: обработка истёкшего токена (401) ──────────────────
// Если сервер вернул 401 — пробуем обновить access через refresh.
// Если refresh тоже не помог — разлогиниваем пользователя.
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as typeof error.config & { _retry?: boolean };

    if (error.response?.status === 401 && !original._retry) {
      const refresh = localStorage.getItem('refresh_token');

      // Нет refresh-токена — сразу разлогиниваем
      if (!refresh) {
        clearTokens();
        window.dispatchEvent(new Event('gotrip:logout'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Другой запрос уже обновляет токен — ставим в очередь
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers!.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post<{ access: string }>(
          `${BASE_URL}/api/auth/refresh/`,
          { refresh }
        );
        localStorage.setItem('access_token', data.access);
        api.defaults.headers.common.Authorization = `Bearer ${data.access}`;
        processQueue(null, data.access);
        return api(original);
      } catch (err) {
        processQueue(err, null);
        clearTokens();
        window.dispatchEvent(new Event('gotrip:logout'));
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
export const saveTokens = (access: string, refresh: string) => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
};

export const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};
