import { useState, useEffect } from 'react';
import styles from './AuthModal.module.css';
import { useAuthStore } from '../../store/authStore';

type AuthMode = 'login' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  onClose: () => void;
  onSuccess?: () => void;
}

const AuthModal = ({ isOpen, initialMode = 'login', onClose, onSuccess }: AuthModalProps) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const storeError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  // Синхронизируем mode когда родитель передаёт другой initialMode
  // (например кнопка "Войти" vs "Зарегистрироваться" в Navbar)
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      resetFields();
      clearError();
    }
  }, [isOpen, initialMode]);

  const resetFields = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setLocalError('');
  };

  const switchMode = (m: AuthMode) => {
    setMode(m);
    resetFields();
    clearError();
  };

  if (!isOpen) return null;

  const error = localError || storeError;

  const validate = (): string | null => {
    if (!username.trim()) return 'Введите имя пользователя';
    if (username.length > 150) return 'Имя пользователя не более 150 символов';
    if (!/^[\w.@+-]+$/.test(username)) return 'Только буквы, цифры и символы @/./+/-/_';
    if (!password) return 'Введите пароль';
    if (password.length < 8) return 'Пароль должен быть не менее 8 символов';
    if (mode === 'register' && password !== confirmPassword) return 'Пароли не совпадают';
    return null;
  };

  const handleSubmit = async () => {
    clearError();
    const validationError = validate();
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError('');

    try {
      if (mode === 'login') {
        await login({ username: username.trim(), password });
      } else {
        await register({
          username: username.trim(),
          password,
          email: email.trim() || undefined,
        });
      }
      onSuccess?.();
      onClose();
    } catch {
      // ошибка уже отражена в storeError
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Вход' : 'Регистрация'}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Закрыть">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className={styles.logo}>
          <span className={styles.logoDot}/>GoTrip
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}
            onClick={() => switchMode('login')}
          >
            Вход
          </button>
          <button
            className={`${styles.tab} ${mode === 'register' ? styles.tabActive : ''}`}
            onClick={() => switchMode('register')}
          >
            Регистрация
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-username">Имя пользователя</label>
            <input
              id="auth-username"
              type="text"
              className={styles.input}
              placeholder="ivan_petrov"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              disabled={isLoading}
            />
          </div>

          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-email">
                Email <span className={styles.optional}>(необязательно)</span>
              </label>
              <input
                id="auth-email"
                type="email"
                className={styles.input}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-password">Пароль</label>
            <input
              id="auth-password"
              type="password"
              className={styles.input}
              placeholder="Минимум 8 символов"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              disabled={isLoading}
              onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSubmit()}
            />
          </div>

          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-confirm">Повторите пароль</label>
              <input
                id="auth-confirm"
                type="password"
                className={styles.input}
                placeholder="Повторите пароль"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                disabled={isLoading}
                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSubmit()}
              />
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          <button
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading
              ? (mode === 'login' ? 'Входим...' : 'Регистрируемся...')
              : (mode === 'login' ? 'Войти' : 'Создать аккаунт')}
          </button>

          {mode === 'login' && (
            <p className={styles.switchHint}>
              Нет аккаунта?{' '}
              <button className={styles.switchLink} onClick={() => switchMode('register')}>
                Зарегистрироваться
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p className={styles.switchHint}>
              Уже есть аккаунт?{' '}
              <button className={styles.switchLink} onClick={() => switchMode('login')}>
                Войти
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
