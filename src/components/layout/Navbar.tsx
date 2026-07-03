import styles from './Navbar.module.css';
import { useMapStore } from '../../store/mapStore';

type NavView = 'map' | 'top' | 'about';

interface NavbarProps {
  activeView?: NavView;
  isAuthenticated?: boolean;
  userName?: string;
  onNavClick?: (view: NavView) => void;
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
}

const Navbar = ({
  activeView = 'map',
  isAuthenticated = false,
  userName = '',
  onNavClick,
  onLoginClick,
  onRegisterClick,
}: NavbarProps) => {
  const searchValue = useMapStore((s) => s.searchQuery);
  const setSearchQuery = useMapStore((s) => s.setSearchQuery);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <span className={styles.logoDot} />
        GoTrip
      </div>

      <div className={styles.searchWrapper}>
        <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Поиск мест, координаты..."
          value={searchValue}
          onChange={handleSearch}
          aria-label="Поиск мест"
        />
        {searchValue && (
          <button
            type="button"
            className={styles.searchClear}
            onClick={() => setSearchQuery('')}
            aria-label="Очистить поиск"
          >
            ✕
          </button>
        )}
      </div>

      <div className={styles.navLinks}>
        {(['map', 'top', 'about'] as const).map((link) => (
          <button
            key={link}
            className={`${styles.navLink} ${activeView === link ? styles.navLinkActive : ''}`}
            onClick={() => onNavClick?.(link)}
          >
            {{ map: 'Карта', top: 'Топ мест', about: 'О проекте' }[link]}
          </button>
        ))}

        <div className={styles.divider} aria-hidden="true" />

        {isAuthenticated ? (
          <div className={styles.avatar} title={userName}>
            {initials || '?'}
          </div>
        ) : (
          <>
            <button className={styles.btnLogin} onClick={onLoginClick}>Войти</button>
            <button className={styles.btnRegister} onClick={onRegisterClick}>Регистрация</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
