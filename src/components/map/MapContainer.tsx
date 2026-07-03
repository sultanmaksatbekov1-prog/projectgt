import { MapContainer as LeafletMap, TileLayer, ZoomControl, Marker, useMap, useMapEvents } from 'react-leaflet';
import { useEffect, useMemo, useState } from 'react';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './MapView.module.css';
import type { ApiPlace } from '../../types/api';
import { usePlaces } from '../../hooks/usePlaces';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useAuthStore } from '../../store/authStore';
import { useMapStore } from '../../store/mapStore';
import PlaceMarker from './PlaceMarker';
import AddPlaceForm from './AddPlaceForm';

// Дефолтная иконка Leaflet (используется только как fallback, наши метки — кастомные divIcon в PlaceMarker)
const DEFAULT_ICON = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DEFAULT_ICON;

const CHUY_CENTER: [number, number] = [42.87, 74.59];

interface MapViewProps {
  onPlaceSelect?: (place: ApiPlace) => void;
  selectedPlaceId?: number | null;
}

// Даёт доступ к инстансу L.Map снаружи — используется геолокацией и поиском
// чтобы плавно перемещать карту (map.flyTo).
const MapReadyBridge = ({ onReady }: { onReady: (map: L.Map) => void }) => {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
};

// Слушает клики по пустой области карты. Активен только когда
// mapStore.isAddingPlace === true (включается кнопкой "Добавить место").
const AddPlaceClickHandler = () => {
  const isAddingPlace = useMapStore((s) => s.isAddingPlace);
  const setPendingCoords = useMapStore((s) => s.setPendingCoords);

  useMapEvents({
    click: (e) => {
      if (!isAddingPlace) return;
      setPendingCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

const MapView = ({ onPlaceSelect, selectedPlaceId }: MapViewProps) => {
  const { data: places = [] } = usePlaces();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const isAddingPlace = useMapStore((s) => s.isAddingPlace);
  const pendingCoords = useMapStore((s) => s.pendingCoords);
  const setAddingPlace = useMapStore((s) => s.setAddingPlace);
  const setPendingCoords = useMapStore((s) => s.setPendingCoords);
  const searchQuery = useMapStore((s) => s.searchQuery);

  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const { coords: userCoords, isLoading: locating, error: geoError, locate } = useGeolocation();

  // Фильтрация по поиску (название места) — живой поиск без задержки.
  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return places;
    return places.filter((p) => p.name.toLowerCase().includes(q));
  }, [places, searchQuery]);

  // Когда поиск даёт единственный результат — мягко центрируем карту на нём.
  useEffect(() => {
    if (searchQuery.trim() && filteredPlaces.length === 1 && mapInstance) {
      const p = filteredPlaces[0];
      mapInstance.flyTo([p.latitude, p.longitude], 14, { duration: 0.6 });
    }
  }, [searchQuery, filteredPlaces, mapInstance]);

  // Центрируем карту на пользователе после получения геолокации.
  useEffect(() => {
    if (userCoords && mapInstance) {
      mapInstance.flyTo([userCoords.lat, userCoords.lng], 14, { duration: 0.8 });
    }
  }, [userCoords, mapInstance]);

  const handleToggleAddMode = () => {
    setAddingPlace(!isAddingPlace);
  };

  return (
    <section className={styles.wrapper} aria-label="Карта Чуйской области">
      <div className={styles.topControls}>
        {isAuthenticated && (
          <button
            type="button"
            className={`${styles.addPlaceToggle} ${isAddingPlace ? styles.addPlaceToggleActive : ''}`}
            onClick={handleToggleAddMode}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {isAddingPlace ? 'Кликните на карту' : 'Добавить место'}
          </button>
        )}

        <button
          type="button"
          className={styles.locateBtn}
          onClick={locate}
          disabled={locating}
          title="Моё местоположение"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          {locating ? 'Поиск...' : 'Моё местоположение'}
        </button>
      </div>

      {geoError && <div className={styles.geoError}>{geoError}</div>}

      {searchQuery.trim() && (
        <div className={styles.searchHint}>
          {filteredPlaces.length > 0
            ? `Найдено мест: ${filteredPlaces.length}`
            : 'Ничего не найдено'}
        </div>
      )}

      <LeafletMap
        center={CHUY_CENTER}
        zoom={10}
        zoomControl={false}
        className={`${styles.map} ${isAddingPlace ? styles.mapAddMode : ''}`}
      >
        <TileLayer
          attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <ZoomControl position="topright" />

        <MapReadyBridge onReady={setMapInstance} />
        <AddPlaceClickHandler />

        {userCoords && (
          <Marker
            position={[userCoords.lat, userCoords.lng]}
            icon={L.divIcon({
              className: '',
              html: `<div style="width:14px;height:14px;background:#1A5D8F;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 4px rgba(26,93,143,0.25)"></div>`,
              iconSize: [14, 14],
              iconAnchor: [7, 7],
            })}
          />
        )}

        {/* Кластеризация меток при отдалении — п.3.2 ТЗ */}
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={60}
          spiderfyOnMaxZoom
          showCoverageOnHover={false}
        >
          {filteredPlaces.map((place) => (
            <PlaceMarker
              key={place.id}
              place={place}
              isActive={place.id === selectedPlaceId}
              onOpenDetails={(p) => onPlaceSelect?.(p)}
            />
          ))}
        </MarkerClusterGroup>
      </LeafletMap>

      {pendingCoords && (
        <AddPlaceForm
          coords={pendingCoords}
          onCancel={() => {
            setPendingCoords(null);
            setAddingPlace(false);
          }}
          onSuccess={() => {
            setPendingCoords(null);
            setAddingPlace(false);
          }}
        />
      )}
    </section>
  );
};

export default MapView;
