import { api } from './client';
import type { ApiPhoto } from '../types/api';

// POST /api/upload/photos/   — загрузка фото (multipart/form-data, требует JWT)
// place или review — опционально, привязывает фото к объекту
export const uploadPhoto = async (
  file: File,
  options?: { placeId?: number; reviewId?: number }
): Promise<ApiPhoto> => {
  const formData = new FormData();
  formData.append('image', file);
  if (options?.placeId)  formData.append('place', String(options.placeId));
  if (options?.reviewId) formData.append('review', String(options.reviewId));

  const { data } = await api.post<ApiPhoto>('/api/upload/photos/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
