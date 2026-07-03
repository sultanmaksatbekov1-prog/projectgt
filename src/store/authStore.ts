import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login as loginApi, register as registerApi, logout as logoutApi } from '../api/auth';
import type { ApiUser, LoginPayload, RegisterPayload } from '../types/api';

interface AuthState {
  user: ApiUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const user = await loginApi(payload);
          set({ user, isAuthenticated: true, isLoading: false });
        } catch {
          set({ isLoading: false, error: 'Неверный логин или пароль' });
          throw new Error('login failed');
        }
      },

      register: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          // Шаг 1: создать аккаунт
          await registerApi(payload);
          // Шаг 2: залогиниться чтобы получить токены
          const user = await loginApi({ username: payload.username, password: payload.password });
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (err: unknown) {
          // Различаем ошибку регистрации (409/400) от ошибки логина
          const status = (err as { response?: { status?: number } })?.response?.status;
          const msg =
            status === 400
              ? 'Проверьте правильность данных. Имя пользователя может быть занято.'
              : 'Не удалось зарегистрироваться. Попробуйте позже.';
          set({ isLoading: false, error: msg });
          throw err;
        }
      },

      logout: () => {
        logoutApi();
        set({ user: null, isAuthenticated: false });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'gotrip-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// Принудительный логаут из api/client.ts (истёк refresh-токен)
window.addEventListener('gotrip:logout', () => {
  useAuthStore.getState().logout();
});
