import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPlaces, fetchPlaceById, fetchTopPlaces, createPlace } from '../api/places';

// queryKey — уникальный ключ для кэша React Query.
// Одинаковый ключ = одни данные. ['places'] кэшируется отдельно от ['places', 5].

export const usePlaces = () =>
  useQuery({
    queryKey: ['places'],
    queryFn: fetchPlaces,
    staleTime: 5 * 60 * 1000, // данные считаются свежими 5 минут — не перезапрашиваем
  });

export const usePlaceById = (id: number | null) =>
  useQuery({
    queryKey: ['places', id],
    queryFn: () => fetchPlaceById(id!),
    enabled: id !== null,   // запрос не пойдёт пока id = null
  });

export const useTopPlaces = () =>
  useQuery({
    queryKey: ['places', 'top'],
    queryFn: fetchTopPlaces,
    staleTime: 5 * 60 * 1000,
  });

// Создание нового места (этап 2: AddPlaceForm). После успеха инвалидируем
// кэш ['places'], чтобы новая метка сразу появилась на карте без перезагрузки.
export const useCreatePlace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPlace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['places'] });
    },
  });
};

