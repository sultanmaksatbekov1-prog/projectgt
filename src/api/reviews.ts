import { api } from './client';
import { normalizeList } from './normalize';
import type { ApiReview, ReviewCreatePayload } from '../types/api';

// GET /api/reviews/                — все отзывы (публично)
export const fetchReviews = async (): Promise<ApiReview[]> => {
  const { data } = await api.get<unknown>('/api/reviews/');
  return normalizeList<ApiReview>(data);
};

// GET /api/reviews/?place=id       — отзывы конкретного места
// Пробуем query param, если сервер поддерживает — иначе фильтруем сами
// после нормализации (на случай пагинированного ответа).
export const fetchReviewsByPlace = async (placeId: number): Promise<ApiReview[]> => {
  const { data } = await api.get<unknown>('/api/reviews/', {
    params: { place: placeId },
  });
  return normalizeList<ApiReview>(data).filter((r) => r.place === placeId);
};

// GET /api/reviews/top/            — топ отзывов (публично)
export const fetchTopReviews = async (): Promise<ApiReview[]> => {
  const { data } = await api.get<unknown>('/api/reviews/top/');
  if (Array.isArray(data) || (data && typeof data === 'object' && 'results' in data)) {
    return normalizeList<ApiReview>(data);
  }
  return data ? [data as ApiReview] : [];
};

// POST /api/reviews/               — создать отзыв (требует JWT)
// Payload: { place, rating, text, visit_date }
export const createReview = async (payload: ReviewCreatePayload): Promise<ApiReview> => {
  const { data } = await api.post<ApiReview>('/api/reviews/', payload);
  return data;
};

// POST /api/reviews/{id}/like/     — лайк/анлайк (требует JWT)
// Сервер сам переключает — повторный вызов снимает лайк
export const toggleLike = async (reviewId: number): Promise<ApiReview> => {
  const { data } = await api.post<ApiReview>(`/api/reviews/${reviewId}/like/`, {});
  return data;
};

// DELETE /api/reviews/{id}/        — удалить свой отзыв (требует JWT)
export const deleteReview = async (reviewId: number): Promise<void> => {
  await api.delete(`/api/reviews/${reviewId}/`);
};
