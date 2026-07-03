import { useMemo } from 'react';
import styles from './TopReviews.module.css';
import StarRating from '../ui/StarRating';
import SkeletonCard from '../ui/SkeletonCard';
import { useTopReviews } from '../../hooks/useReviews';
import { usePlaces } from '../../hooks/usePlaces';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

const getInitials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?';

// «Читать далее» по п.3.4 ТЗ — первые 150 символов, остальное скрыто
// (полный текст открывается в боковой панели места, отдельного модала нет).
const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

// Секция «Топ отзывов» — п.3.4 ТЗ: сетка лучших отзывов по всем местам,
// сортировка по лайкам. Данные с /api/reviews/top/ + названия мест из /api/places/.
const TopReviews = () => {
  const { data: reviews = [], isLoading: reviewsLoading } = useTopReviews();
  const { data: places = [] } = usePlaces();

  const placeNameById = useMemo(() => {
    const map = new Map<number, string>();
    places.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [places]);

  const top = [...reviews].sort((a, b) => b.likes_count - a.likes_count).slice(0, 4);

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 className={styles.title}>Лучшие отзывы</h2>
          <p className={styles.subtitle}>Самые полезные отзывы от нашего сообщества</p>
        </div>

        {reviewsLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} variant="review" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Пока нет отзывов</p>
            <span>Станьте первым, кто поделится впечатлением о месте!</span>
          </div>
        ) : (
          <div className={styles.grid}>
            {top.map((review) => (
              <article key={review.id} className={styles.card}>
                <div className={styles.cardTop}>
                  {review.author_avatar ? (
                    <img src={review.author_avatar} alt={review.author_name} className={styles.avatarImg} />
                  ) : (
                    <div className={styles.avatar}>{getInitials(review.author_name)}</div>
                  )}
                  <div className={styles.meta}>
                    <p className={styles.authorName}>{review.author_name}</p>
                    <p className={styles.placeName}>
                      {placeNameById.get(review.place) ?? 'Неизвестное место'}
                    </p>
                  </div>
                  <StarRating value={review.rating} size="sm" />
                </div>

                <p className={styles.text}>«{truncate(review.text, 150)}»</p>

                <div className={styles.cardFooter}>
                  <span className={styles.date}>{formatDate(review.created_at)}</span>
                  <span className={styles.likes}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    {review.likes_count}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TopReviews;
