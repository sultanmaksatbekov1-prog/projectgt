import { api, saveTokens, clearTokens } from './client';
import type { LoginPayload, LoginResponse, RegisterPayload, ApiUser } from '../types/api';

// POST /api/auth/login/
// Возвращает токены, сохраняет их, и строит объект ApiUser из ответа.
// SimpleJWT по умолчанию не кладёт username в payload токена,
// поэтому берём его из входного payload (пользователь сам его ввёл).
export const login = async (payload: LoginPayload): Promise<ApiUser> => {
  const { data } = await api.post<LoginResponse>('/api/auth/login/', payload);
  saveTokens(data.access, data.refresh);

  // Пробуем декодировать JWT payload для получения user_id.
  // Если поля нет — используем 0 как fallback (id не критичен для UI).
  let userId = 0;
  try {
    const jwtPayload = JSON.parse(atob(data.access.split('.')[1]));
    userId = jwtPayload.user_id ?? 0;
  } catch {
    // malformed jwt — продолжаем без id
  }

  return {
    id: userId,
    username: payload.username,
    email: '',
    first_name: '',
    last_name: '',
  };
};

// POST /api/auth/register/
// Только регистрация — НЕ логинит автоматически.
// Caller (authStore) сам вызовет login после успешной регистрации.
export const register = async (payload: RegisterPayload): Promise<ApiUser> => {
  const { data } = await api.post<ApiUser>('/api/auth/register/', payload);
  return data;
};

// Выход — чистим токены локально (JWT stateless)
export const logout = (): void => {
  clearTokens();
};
