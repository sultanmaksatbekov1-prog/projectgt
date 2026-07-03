import { useState } from 'react';
import styles from './ReviewList.module.css';
import ReviewCard from './ReviewCard';
import type { ApiReview } from '../../types/api';

type SortMode = 'date' | 'popular';

interface ReviewListProps {
  reviews: ApiReview[];
  isLoading: boolean;
  currentUserId?: number;
  likedIds: Set<number>;
  onLike: (id: number) => void;
  onDelete: (id: number) => void;
  onReport: (id: number) => void;
  onPhotoClick: (urls: string[], index: number) => void;
}

const PAGE_SIZE = 5;

// Список отзывов — п.3.3.3 и 4.3 ТЗ:
// сортировка по дате/популярности, постраничная «Load more»,
// удаление своих отзывов, лайк, жалоба.
const ReviewList = ({
  reviews,
  isLoading,
  currentUserId,
  likedIds,
  onLike,
  onDelete,
  onReport,
  onPhotoClick,
}: ReviewListProps) => {
  const [sort, setSort] = useState<SortMode>('date');
  const [page, setPage] = useState(1);

  const sorted = [...reviews].sort((a, b) => {
    if (sort === 'date') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    return b.likes_count - a.likes_count;
  });

  const visible = sorted.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < sorted.length;

  if (isLoading) {
    return (
      <div className={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.skeleton} />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className={styles.empty}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <p>Отзывов пока нет</p>
        <span>Будьте первым, кто расскажет об этом месте!</span>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.sortBar}>
        <span className={styles.sortLabel}>Сортировка:</span>
        <button
          className={`${styles.sortBtn} ${sort === 'date' ? styles.sortBtnActive : ''}`}
          onClick={() => { setSort('date'); setPage(1); }}
        >
          По дате
        </button>
        <button
          className={`${styles.sortBtn} ${sort === 'popular' ? styles.sortBtnActive : ''}`}
          onClick={() => { setSort('popular'); setPage(1); }}
        >
          По популярности
        </button>
      </div>

      <div className={styles.list}>
        {visible.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            isLikedByMe={likedIds.has(review.id)}
            isOwnReview={review.author === currentUserId}
            onLike={onLike}
            onDelete={review.author === currentUserId ? onDelete : undefined}
            onReport={review.author !== currentUserId ? onReport : undefined}
            onPhotoClick={(url) => {
              const urls = review.photos.map((p) => p.image);
              onPhotoClick(urls, urls.indexOf(url));
            }}
          />
        ))}
      </div>

      {hasMore && (
        <button className={styles.loadMoreBtn} onClick={() => setPage((p) => p + 1)}>
          Показать ещё ({sorted.length - visible.length})
        </button>
      )}
    </div>
  );
};

export default ReviewList;
