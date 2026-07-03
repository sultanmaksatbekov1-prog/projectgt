import styles from './TopPlaces.module.css';
import StarRating from '../ui/StarRating';
import SkeletonCard from '../ui/SkeletonCard';
import type { ApiPlace } from '../../types/api';
import { CATEGORY_LABELS } from '../../types/place';
import { useTopPlaces } from '../../hooks/usePlaces';

interface TopPlacesProps {
  onPlaceSelect?: (place: ApiPlace) => void;
}

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

// Секция «Топ мест» — п.3.5 ТЗ: сетка из 6-9 карточек, отсортированных
// по рейтингу/количеству отзывов. Данные приходят с /api/places/top/.
const TopPlaces = ({ onPlaceSelect }: TopPlacesProps) => {
  const { data: places = [], isLoading } = useTopPlaces();
  const top = places.slice(0, 9);

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 className={styles.title}>Топ мест</h2>
          <p className={styles.subtitle}>Самые высокооценённые места Чуйской области</p>
        </div>

        {isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} variant="place" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Пока нет мест с отзывами</p>
            <span>Будьте первым, кто добавит место на карту!</span>
          </div>
        ) : (
          <div className={styles.grid}>
            {top.map((place, i) => {
              const rating = parseFloat(place.average_rating) || 0;
              const cover = place.photos[0]?.image;

              return (
                <article
                  key={place.id}
                  className={styles.card}
                  onClick={() => onPlaceSelect?.(place)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${place.name}, рейтинг ${place.average_rating}`}
                  onKeyDown={(e) => e.key === 'Enter' && onPlaceSelect?.(place)}
                >
                  <div className={styles.cardImage}>
                    {cover ? (
                      <img src={cover} alt={place.name} loading="lazy" className={styles.cardPhoto} />
                    ) : (
                      <div className={styles.imagePlaceholder}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                        </svg>
                      </div>
                    )}
                    <span className={styles.rank}>#{i + 1}</span>
                    <span className={styles.categoryBadge}>{CATEGORY_LABELS[place.category]}</span>
                  </div>

                  <div className={styles.cardBody}>
                    <h3 className={styles.cardName}>{place.name}</h3>
                    <div className={styles.cardRating}>
                      <StarRating value={rating} size="sm" />
                      <span className={styles.ratingNum}>{rating > 0 ? rating.toFixed(1) : '—'}</span>
                      <span className={styles.reviewCount}>· {place.review_count} отз.</span>
                    </div>
                    <p className={styles.cardDesc}>{truncate(place.description, 100)}</p>
                    <button
                      className={styles.viewOnMapBtn}
                      onClick={(e) => { e.stopPropagation(); onPlaceSelect?.(place); }}
                    >
                      Смотреть на карте →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default TopPlaces;
