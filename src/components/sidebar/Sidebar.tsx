import { useState, useEffect, useRef } from 'react';
import styles from './Sidebar.module.css';
import Lightbox from '../ui/Lightbox';
import PlaceHeader from './PlaceHeader';
import PhotoGallery from './PhotoGallery';
import ReviewList from './ReviewList';
import AddReviewForm, { type ReviewFormData } from './AddReviewForm';
import type { ApiPlace } from '../../types/api';
import { useReviews, useCreateReview, useToggleLike, useDeleteReview } from '../../hooks/useReviews';
import { uploadPhoto } from '../../api/upload';
import { useAuthStore } from '../../store/authStore';

interface SidebarProps {
  place: ApiPlace | null;
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated?: boolean;
  onRequireLogin?: () => void;
}

const SWIPE_CLOSE_THRESHOLD = 90;

const LIKED_KEY = 'gotrip-liked-reviews';
const loadLiked = (): Set<number> => {
  try { return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) ?? '[]') as number[]); }
  catch { return new Set(); }
};
const saveLiked = (s: Set<number>) =>
  localStorage.setItem(LIKED_KEY, JSON.stringify([...s]));

const Sidebar = ({ place, isOpen, onClose, isAuthenticated = false, onRequireLogin }: SidebarProps) => {
  const [activeTab, setActiveTab] = useState<'info' | 'reviews'>('info');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [likedIds, setLikedIds] = useState<Set<number>>(loadLiked);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const dragStartY = useRef<number | null>(null);
  const isDragging = useRef(false);

  const currentUserId = useAuthStore((s) => s.user?.id);
  const placeId = place?.id ?? null;

  const { data: reviews = [], isLoading: reviewsLoading } = useReviews(placeId);
  const createReview = useCreateReview(placeId ?? 0);
  const toggleLike = useToggleLike(placeId);
  const deleteReview = useDeleteReview(placeId);

  useEffect(() => {
    if (place) {
      setActiveTab('info');
      setShowReviewForm(false);
      setLightboxImages(null);
      setDragOffset(0);
      setReviewError(null);
    }
  }, [place]);

  const handleDragStart = (y: number) => { dragStartY.current = y; isDragging.current = true; };
  const handleDragMove = (y: number) => {
    if (!isDragging.current || dragStartY.current === null) return;
    setDragOffset(Math.max(0, y - dragStartY.current));
  };
  const handleDragEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (dragOffset > SWIPE_CLOSE_THRESHOLD) onClose();
    setDragOffset(0);
    dragStartY.current = null;
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => handleDragMove(e.clientY);
    const onUp = () => handleDragEnd();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragOffset]);

  const handleLike = (reviewId: number) => {
    toggleLike.mutate(reviewId, {
      onSuccess: () => setLikedIds((prev) => {
        const next = new Set(prev);
        next.has(reviewId) ? next.delete(reviewId) : next.add(reviewId);
        saveLiked(next);
        return next;
      }),
    });
  };

  const handleDelete = (reviewId: number) => {
    deleteReview.mutate(reviewId);
  };

  const handleReport = (_reviewId: number) => {
    window.alert('Жалоба отправлена. Спасибо, мы её рассмотрим.');
  };

  const handleSubmitReview = async (data: ReviewFormData) => {
    if (!place) return;
    setReviewError(null);
    try {
      const created = await createReview.mutateAsync({
        place: place.id,
        rating: data.rating,
        text: data.text,
        visit_date: data.visitDate,
      });
      if (data.photos.length > 0) {
        await Promise.all(data.photos.map((file) => uploadPhoto(file, { reviewId: created.id })));
      }
      setShowReviewForm(false);
    } catch {
      setReviewError('Не удалось опубликовать отзыв. Попробуйте снова.');
    }
  };

  if (!place) return null;

  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} aria-hidden="true" />}

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        aria-label={`Информация о месте: ${place.name}`}
        style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)`, transition: 'none' } : undefined}
      >
        {/* Drag handle — только на мобильных (bottom sheet) */}
        <div
          className={styles.dragHandle}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientY)}
          onTouchMove={(e) => handleDragMove(e.touches[0].clientY)}
          onTouchEnd={handleDragEnd}
          onMouseDown={(e) => handleDragStart(e.clientY)}
          aria-hidden="true"
        >
          <span className={styles.dragHandleBar} />
        </div>

        {/* Шапка — п.3.3.1 ТЗ */}
        <PlaceHeader
          place={place}
          onClose={onClose}
          isAuthenticated={isAuthenticated}
          onAddReview={() => { setActiveTab('reviews'); setShowReviewForm(true); }}
          onRequireLogin={onRequireLogin}
        />

        {/* Табы */}
        <div className={styles.tabs}>
          {(['info', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {{ info: 'Описание', reviews: `Отзывы (${reviews.length})` }[tab]}
            </button>
          ))}
        </div>

        {/* Контент */}
        <div className={styles.body}>
          {activeTab === 'info' && (
            <div className={styles.infoTab}>
              {/* Фотогалерея — п.3.3.2 ТЗ */}
              <PhotoGallery
                photos={place.photos}
                isAuthenticated={isAuthenticated}
                onPhotoClick={(i) => {
                  setLightboxImages(place.photos.map((p) => p.image));
                  setLightboxIndex(i);
                }}
                onAddPhoto={() => {
                  setActiveTab('reviews');
                  setShowReviewForm(true);
                }}
              />

              <div className={styles.infoBody}>
                <p className={styles.description}>{place.description}</p>
                <div className={styles.coords}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  {place.latitude.toFixed(4)}° с.ш., {place.longitude.toFixed(4)}° в.д.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className={styles.reviewsTab}>
              {showReviewForm ? (
                <AddReviewForm
                  isAuthenticated={isAuthenticated}
                  isSubmitting={createReview.isPending}
                  error={reviewError}
                  onCancel={() => { setShowReviewForm(false); setReviewError(null); }}
                  onSubmit={handleSubmitReview}
                  onRequireLogin={onRequireLogin}
                />
              ) : (
                <button
                  className={styles.writeReviewBtn}
                  onClick={() => {
                    if (!isAuthenticated) { onRequireLogin?.(); return; }
                    setShowReviewForm(true);
                  }}
                >
                  + Написать отзыв
                </button>
              )}

              {/* Список отзывов — п.3.3.3 и 4.3 ТЗ */}
              <ReviewList
                reviews={reviews}
                isLoading={reviewsLoading}
                currentUserId={currentUserId}
                likedIds={likedIds}
                onLike={handleLike}
                onDelete={handleDelete}
                onReport={handleReport}
                onPhotoClick={(urls, index) => {
                  setLightboxImages(urls);
                  setLightboxIndex(index);
                }}
              />
            </div>
          )}
        </div>
      </aside>

      {lightboxImages && (
        <Lightbox
          images={lightboxImages}
          index={lightboxIndex}
          onClose={() => setLightboxImages(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
};

export default Sidebar;
