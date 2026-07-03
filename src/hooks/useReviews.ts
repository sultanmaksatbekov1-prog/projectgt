import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchReviewsByPlace,
  fetchTopReviews,
  createReview,
  toggleLike,
  deleteReview,
} from '../api/reviews';
import type { ReviewCreatePayload } from '../types/api';

export const useReviews = (placeId: number | null) =>
  useQuery({
    queryKey: ['reviews', placeId],
    queryFn: () => fetchReviewsByPlace(placeId!),
    enabled: placeId !== null,
  });

export const useTopReviews = () =>
  useQuery({
    queryKey: ['reviews', 'top'],
    queryFn: fetchTopReviews,
    staleTime: 5 * 60 * 1000,
  });

// useMutation — для операций изменения данных (POST/PATCH/DELETE).
// onSuccess → инвалидируем кэш, React Query сам перезапрашивает свежие данные.

export const useCreateReview = (placeId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReviewCreatePayload) => createReview(payload),
    onSuccess: () => {
      // После успешного создания — обновляем список отзывов и данные места (rating меняется)
      qc.invalidateQueries({ queryKey: ['reviews', placeId] });
      qc.invalidateQueries({ queryKey: ['places', placeId] });
      qc.invalidateQueries({ queryKey: ['places'] });
    },
  });
};

export const useToggleLike = (placeId: number | null) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: number) => toggleLike(reviewId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', placeId] });
      qc.invalidateQueries({ queryKey: ['reviews', 'top'] });
    },
  });
};

export const useDeleteReview = (placeId: number | null) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: number) => deleteReview(reviewId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', placeId] });
      qc.invalidateQueries({ queryKey: ['places', placeId] });
      qc.invalidateQueries({ queryKey: ['places'] });
    },
  });
};
