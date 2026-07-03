import { useState, useCallback } from 'react';

interface GeolocationResult {
  coords: { lat: number; lng: number } | null;
  isLoading: boolean;
  error: string | null;
  locate: () => void;
}

// Хук "Моё местоположение" — запрашивает геолокацию браузера и возвращает
// координаты. Сама карта центрируется на них в MapContainer.tsx через map.flyTo.
export const useGeolocation = (): GeolocationResult => {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Геолокация не поддерживается вашим браузером');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setIsLoading(false);
      },
      (err) => {
        setIsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Доступ к местоположению запрещён');
        } else {
          setError('Не удалось определить местоположение');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  return { coords, isLoading, error, locate };
};
