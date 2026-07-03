import { useState } from 'react';
import styles from './StarRating.module.css';

interface StarRatingProps {
  value?: number;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onChange?: (rating: number) => void;
}

const StarRating = ({ value = 0, interactive = false, size = 'md', onChange }: StarRatingProps) => {
  const [hovered, setHovered] = useState(0);

  const displayed = interactive ? (hovered || value) : value;

  return (
    <div className={`${styles.stars} ${styles[size]}`} aria-label={`Рейтинг: ${value} из 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${styles.star} ${displayed >= star ? styles.starFilled : styles.starEmpty}`}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onChange?.(star)}
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-label={interactive ? `Оценить на ${star}` : undefined}
          onKeyDown={(e) => interactive && e.key === 'Enter' && onChange?.(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
