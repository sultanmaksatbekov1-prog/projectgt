import { useState } from 'react';
import styles from './AddReviewForm.module.css';
import StarRating from '../ui/StarRating';
import ImageUpload from '../ui/ImageUpload';

export interface ReviewFormData {
  rating: number;
  text: string;
  visitDate: string;
  photos: File[];
}

interface AddReviewFormProps {
  isAuthenticated: boolean;
  isSubmitting?: boolean;
  error?: string | null;
  onSubmit: (data: ReviewFormData) => void;
  onCancel: () => void;
  onRequireLogin?: () => void;
}

const MAX_CHARS = 1000;

// Форма добавления отзыва — п.3.3.4 ТЗ. Для неавторизованных показывает CTA
// "Войдите, чтобы оставить отзыв" вместо самой формы.
const AddReviewForm = ({
  isAuthenticated,
  isSubmitting = false,
  error,
  onSubmit,
  onCancel,
  onRequireLogin,
}: AddReviewFormProps) => {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  const isValid = rating > 0 && text.trim().length >= 10 && visitDate;

  if (!isAuthenticated) {
    return (
      <div className={styles.guestCta}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
        <p>Войдите, чтобы оставить отзыв</p>
        <button className={styles.loginBtn} onClick={onRequireLogin}>Войти</button>
      </div>
    );
  }

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h3 className={styles.formTitle}>Ваш отзыв</h3>
        <button className={styles.cancelBtn} onClick={onCancel} aria-label="Отмена">✕</button>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Оценка</label>
        <StarRating value={rating} interactive size="lg" onChange={setRating} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="review-text">Ваш отзыв</label>
        <textarea
          id="review-text"
          className={styles.textarea}
          placeholder="Расскажите о своих впечатлениях..."
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          rows={4}
        />
        <span className={`${styles.counter} ${text.length > MAX_CHARS * 0.9 ? styles.counterWarn : ''}`}>
          {text.length}/{MAX_CHARS}
        </span>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="visit-date">Дата посещения</label>
        <input
          id="visit-date"
          type="date"
          className={styles.dateInput}
          value={visitDate}
          onChange={(e) => setVisitDate(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Фото (необязательно)</label>
        <ImageUpload files={photos} onChange={setPhotos} />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.formActions}>
        <button className={styles.cancelBtn2} onClick={onCancel} disabled={isSubmitting}>Отмена</button>
        <button
          className={styles.submitBtn}
          disabled={!isValid || isSubmitting}
          onClick={() => isValid && onSubmit({ rating, text, visitDate, photos })}
        >
          {isSubmitting ? 'Публикация...' : 'Опубликовать'}
        </button>
      </div>
    </div>
  );
};

export default AddReviewForm;
