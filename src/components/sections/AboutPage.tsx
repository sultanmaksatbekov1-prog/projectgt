import styles from './AboutPage.module.css';

// Страница «О проекте» — статическая информация о GoTrip.
// Показывается при клике на «О проекте» в навбаре (п.3.1 ТЗ).
const AboutPage = () => (
  <main className={styles.page}>
    <div className={styles.inner}>

      <div className={styles.hero}>
        <div className={styles.heroLogo}>
          <span className={styles.heroDot} />GoTrip
        </div>
        <h1 className={styles.heroTitle}>Туристическая карта Чуйской области</h1>
        <p className={styles.heroSubtitle}>
          Интерактивный инструмент для изучения достопримечательностей,
          чтения и публикации отзывов о туристических местах Кыргызстана.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <h3>Интерактивная карта</h3>
          <p>Исследуйте туристические места Чуйской области на интерактивной карте с кластеризацией меток и геолокацией.</p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <h3>Отзывы туристов</h3>
          <p>Читайте честные отзывы от местных жителей и туристов, делитесь своими впечатлениями о посещённых местах.</p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <h3>Рейтинги и оценки</h3>
          <p>Система рейтингов помогает найти лучшие места. Средний рейтинг вычисляется автоматически из всех отзывов.</p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
          <h3>Фотографии мест</h3>
          <p>Загружайте фотографии к отзывам и просматривайте галереи мест в полноэкранном лайтбоксе.</p>
        </div>
      </div>

      <div className={styles.section}>
        <h2>О проекте</h2>
        <p>
          GoTrip — веб-приложение для анализа туристического спроса на территории Чуйской области Кыргызстана.
          Главная цель — предоставить туристам и местным жителям удобный инструмент для изучения достопримечательностей.
        </p>
        <p>
          Проект вдохновлён интерфейсом 2ГИС: боковая панель с детальной информацией, интерактивная карта с метками,
          система оценок и фотографий. Ключевое отличие — акцент на туристическом опыте.
        </p>
      </div>

      <div className={styles.section}>
        <h2>Контакты</h2>
        <div className={styles.contacts}>
          <a href="mailto:info@gotrip.kg" className={styles.contactLink}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            info@gotrip.kg
          </a>
          <a href="https://github.com/sultanmaksatbekov1-prog/GO-TRIP" target="_blank" rel="noopener noreferrer" className={styles.contactLink}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            GitHub
          </a>
        </div>
      </div>

      <div className={styles.legal}>
        <p>© 2025 GoTrip. Все права защищены.</p>
        <div className={styles.legalLinks}>
          <a href="#" className={styles.legalLink}>Условия использования</a>
          <a href="#" className={styles.legalLink}>Политика конфиденциальности</a>
        </div>
      </div>

    </div>
  </main>
);

export default AboutPage;
