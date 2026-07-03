import styles from './MarkerTooltip.module.css';
import type { ApiPlace } from '../../types/api';
import { CATEGORY_LABELS } from '../../types/place';

interface MarkerTooltipProps {
  place: ApiPlace;
  onOpenDetails: () => void;
}

// Мини-превью при одиночном клике на метку (3.2.1 ТЗ).
// Двойной клик на саму метку открывает Sidebar — это уже обрабатывается в PlaceMarker.
const MarkerTooltip = ({ place, onOpenDetails }: MarkerTooltipProps) => {
  const rating = parseFloat(place.average_rating) || 0;
  const photo = place.photos[0]?.image;

  return (
    <div className={styles.tooltip}>
      {photo && (
        <img src={photo} alt={place.name} className={styles.photo} />
      )}
      <p className={styles.category}>
        {CATEGORY_LABELS[place.category]}
      </p>
      <p className={styles.name}>{place.name}</p>
      <p className={styles.rating}>
        <span className={styles.stars} aria-hidden="true">
          {'★'.repeat(Math.round(rating))}
          {'☆'.repeat(5 - Math.round(rating))}
        </span>
        <span className={styles.ratingNum}>
          {rating > 0 ? rating.toFixed(1) : '—'}
        </span>
        <span className={styles.reviewCount}>· {place.review_count} отз.</span>
      </p>
      <button
        type="button"
        className={styles.detailsBtn}
        onClick={(e) => {
          e.stopPropagation();
          onOpenDetails();
        }}
      >
        Подробнее →
      </button>
      <p className={styles.hint}>Дважды кликните на метку для открытия панели</p>
    </div>
  );
};

export default MarkerTooltip;
