import { api } from './client';
import { normalizeList } from './normalize';
import type { ApiPlace } from '../types/api';

export interface CreatePlacePayload {
  name: string;
  description: string;
  category: ApiPlace['category'];
  latitude: number;
  longitude: number;
}

// Нормализует одно место — гарантирует что photos всегда массив
const normPlace = (p: ApiPlace): ApiPlace => ({
  ...p,
  photos: Array.isArray(p.photos) ? p.photos : [],
});

// GET /api/places/
export const fetchPlaces = async (): Promise<ApiPlace[]> => {
  const { data } = await api.get<unknown>('/api/places/');
  return normalizeList<ApiPlace>(data).map(normPlace);
};

// GET /api/places/{id}/
export const fetchPlaceById = async (id: number): Promise<ApiPlace> => {
  const { data } = await api.get<ApiPlace>(`/api/places/${id}/`);
  return normPlace(data);
};

// GET /api/places/top/
export const fetchTopPlaces = async (): Promise<ApiPlace[]> => {
  const { data } = await api.get<unknown>('/api/places/top/');
  const list =
    Array.isArray(data) || (data && typeof data === 'object' && 'results' in data)
      ? normalizeList<ApiPlace>(data)
      : data
      ? [data as ApiPlace]
      : [];
  return list.map(normPlace);
};

// POST /api/places/
export const createPlace = async (payload: CreatePlacePayload): Promise<ApiPlace> => {
  const { data } = await api.post<ApiPlace>('/api/places/', payload);
  return normPlace(data);
};
