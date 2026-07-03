import styles from './PhotoGallery.module.css';
import type { ApiPhoto } from '../../types/api';

interface PhotoGalleryProps {
  photos: ApiPhoto[];
  isAuthenticated: boolean;
  onPhotoClick: (index: number) => void;
  onAddPhoto?: () => void;
}

// Фотогалерея места — п.3.3.2 ТЗ:
// горизонтальная прокрутка, клик открывает лайтбокс,
// кнопка «Добавить фото» для авторизованных пользователей.
const PhotoGallery = ({ photos, isAuthenticated, onPhotoClick, onAddPhoto }: PhotoGalleryProps) => {
  if (photos.length === 0 && !isAuthenticated) {
    return (
      <div className={styles.gallery}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.placeholder}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.galleryWrapper}>
      <div className={styles.gallery}>
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            className={styles.photoBtn}
            onClick={() => onPhotoClick(i)}
            aria-label={`Открыть фото ${i + 1}`}
          >
            <img
              src={photo.image}
              alt={`Фото места ${i + 1}`}
              className={styles.photo}
              loading="lazy"
            />
          </button>
        ))}

        {/* Кнопка «Добавить фото» — п.3.3.2 ТЗ, только для авторизованных */}
        {isAuthenticated && (
          <button className={styles.addPhotoBtn} onClick={onAddPhoto} aria-label="Добавить фото">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span>Добавить фото</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PhotoGallery;
