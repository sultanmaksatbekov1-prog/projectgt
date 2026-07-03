import styles from './PlaceHeader.module.css';
import StarRating from '../ui/StarRating';
import type { ApiPlace } from '../../types/api';
import { CATEGORY_LABELS } from '../../types/place';

interface PlaceHeaderProps {
  place: ApiPlace;
  onClose: () => void;
  isAuthenticated: boolean;
  onAddReview: () => void;
  onRequireLogin?: () => void;
}

// Шапка боковой панели — п.3.3.1 ТЗ:
// название, категория, рейтинг, кнопки действий.
const PlaceHeader = ({ place, onClose, isAuthenticated, onAddReview, onRequireLogin }: PlaceHeaderProps) => {
  const avgRating = parseFloat(place.average_rating) || 0;

  const handleReviewClick = () => {
    if (!isAuthenticated) {
      onRequireLogin?.();
      return;
    }
    onAddReview();
  };

  return (
    <div className={styles.header}>
      <div className={styles.headerTop}>
        <div>
          <span className={styles.category}>{CATEGORY_LABELS[place.category]}</span>
          <h2 className={styles.name}>{place.name}</h2>
        </div>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Закрыть панель">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div className={styles.ratingRow}>
        <StarRating value={avgRating} size="md" />
        <span className={styles.ratingNum}>{avgRating > 0 ? avgRating.toFixed(1) : '—'}</span>
        <span className={styles.reviewCount}>{place.review_count} отзывов</span>
      </div>

      <div className={styles.actions}>
        <button className={styles.actionBtnPrimary} onClick={handleReviewClick}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Оставить отзыв
        </button>
        <button
          className={styles.actionBtn}
          onClick={() => {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
            window.open(url, '_blank', 'noopener');
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <polygon points="3 11 22 2 13 21 11 13 3 11"/>
          </svg>
          Маршрут
        </button>
        <button
          className={styles.actionBtn}
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: place.name, url: window.location.href });
            } else {
              navigator.clipboard.writeText(window.location.href);
            }
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
          Поделиться
        </button>
      </div>
    </div>
  );
};

export default PlaceHeader;
