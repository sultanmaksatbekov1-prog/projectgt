import styles from './ReviewCard.module.css';
import StarRating from '../ui/StarRating';
import type { ApiReview } from '../../types/api';

interface ReviewCardProps {
  review: ApiReview;
  isLikedByMe: boolean;
  isOwnReview?: boolean;
  onLike: (reviewId: number) => void;
  onDelete?: (reviewId: number) => void;
  onReport?: (reviewId: number) => void;
  onPhotoClick?: (photoUrl: string) => void;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

const getInitials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?';

// Карточка одного отзыва — п.3.3.3 ТЗ: аватар/имя, дата посещения,
// рейтинг, текст, фото из поездки, лайк и жалоба.
const ReviewCard = ({ review, isLikedByMe, isOwnReview, onLike, onDelete, onReport, onPhotoClick }: ReviewCardProps) => (
  <article className={styles.card}>
    <div className={styles.top}>
      {review.author_avatar ? (
        <img src={review.author_avatar} alt={review.author_name} className={styles.avatarImg} />
      ) : (
        <div className={styles.avatar}>{getInitials(review.author_name)}</div>
      )}
      <div className={styles.meta}>
        <p className={styles.authorName}>{review.author_name}</p>
        <p className={styles.visitDate}>Посещение: {formatDate(review.visit_date)}</p>
      </div>
      <StarRating value={review.rating} size="sm" />
    </div>

    <p className={styles.text}>{review.text}</p>

    {review.photos.length > 0 && (
      <div className={styles.photos}>
        {review.photos.map((photo) => (
          <img
            key={photo.id}
            src={photo.image}
            alt={`Фото от ${review.author_name}`}
            className={styles.photoThumb}
            onClick={() => onPhotoClick?.(photo.image)}
            role={onPhotoClick ? 'button' : undefined}
          />
        ))}
      </div>
    )}

    <div className={styles.footer}>
      <span className={styles.date}>{formatDate(review.created_at)}</span>
      <div className={styles.footerActions}>
        <button
          className={`${styles.likeBtn} ${isLikedByMe ? styles.likeBtnActive : ''}`}
          onClick={() => onLike(review.id)}
          aria-label={isLikedByMe ? 'Убрать лайк' : 'Поставить лайк'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24"
            fill={isLikedByMe ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          {review.likes_count}
        </button>
        {onReport && (
          <button className={styles.reportBtn} onClick={() => onReport(review.id)}>
            Пожаловаться
          </button>
        )}
        {isOwnReview && onDelete && (
          <button
            className={styles.deleteBtn}
            onClick={() => { if (window.confirm('Удалить этот отзыв?')) onDelete(review.id); }}
          >
            Удалить
          </button>
        )}
      </div>
    </div>
  </article>
);

export default ReviewCard;
