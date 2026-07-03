import styles from './Footer.module.css';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.brand}>
        <div className={styles.logo}>
          <span className={styles.logoDot} />
          GoTrip
        </div>
        <p className={styles.desc}>
          Интерактивная карта туристических мест Чуйской области Кыргызстана
        </p>
        <div className={styles.socials}>
          {['instagram', 'telegram', 'facebook'].map((s) => (
            <a key={s} href="#" className={styles.socialLink} aria-label={s}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {s === 'telegram' && <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>}
                {s === 'instagram' && <><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></>}
                {s === 'facebook' && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>}
              </svg>
            </a>
          ))}
        </div>
      </div>

      <div className={styles.links}>
        <h4 className={styles.linksTitle}>Навигация</h4>
        {['Карта', 'Топ мест', 'О проекте', 'Контакты'].map((l) => (
          <a key={l} href="#" className={styles.link}>{l}</a>
        ))}
      </div>

      <div className={styles.links}>
        <h4 className={styles.linksTitle}>Правовая информация</h4>
        {['Условия использования', 'Политика конфиденциальности'].map((l) => (
          <a key={l} href="#" className={styles.link}>{l}</a>
        ))}
      </div>
    </div>

    <div className={styles.bottom}>
      <p>© 2025 GoTrip. Все права защищены.</p>
    </div>
  </footer>
);

export default Footer;
