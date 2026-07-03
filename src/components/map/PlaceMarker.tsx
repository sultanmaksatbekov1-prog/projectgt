import { useMemo, useRef } from 'react';
import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ApiPlace } from '../../types/api';
import MarkerTooltip from './MarkerTooltip';

const CATEGORY_COLORS: Record<string, string> = {
  nature: '#1A6B4A',
  historical: '#7C5C2E',
  recreation: '#1A5D8F',
  food: '#B45309',
  other: '#6B7280',
};

const createPinIcon = (place: ApiPlace, isActive: boolean): L.DivIcon => {
  const color = CATEGORY_COLORS[place.category] ?? '#6B7280';
  return L.divIcon({
    className: '',
    html: renderToStaticMarkup(
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '4px 9px',
          background: color,
          color: '#fff',
          fontFamily: "'Nunito',sans-serif",
          fontSize: 11,
          fontWeight: 700,
          borderRadius: 10,
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
          transform: isActive ? 'scale(1.2)' : 'scale(1)',
          transformOrigin: 'bottom center',
          position: 'relative',
        }}
      >
        {place.name}
        <span
          style={{
            position: 'absolute',
            bottom: -5,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderTop: `5px solid ${color}`,
          }}
        />
      </div>
    ),
    iconAnchor: [40, 32],
    popupAnchor: [0, -36],
  });
};

interface PlaceMarkerProps {
  place: ApiPlace;
  isActive: boolean;
  onOpenDetails: (place: ApiPlace) => void;
}

// Реализует поведение из ТЗ п.3.2.1:
// - одиночный клик -> mini-tooltip (popup с превью)
// - двойной клик -> сразу открывает Sidebar, минуя tooltip
const PlaceMarker = ({ place, isActive, onOpenDetails }: PlaceMarkerProps) => {
  const icon = useMemo(() => createPinIcon(place, isActive), [place, isActive]);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <Marker
      position={[place.latitude, place.longitude]}
      icon={icon}
      eventHandlers={{
        click: (e) => {
          // Leaflet вызывает click перед dblclick — откладываем открытие popup,
          // чтобы успеть отличить одиночный клик от двойного.
          if (clickTimer.current) {
            clearTimeout(clickTimer.current);
            clickTimer.current = null;
            return; // это часть двойного клика — popup не открываем
          }
          clickTimer.current = setTimeout(() => {
            e.target.openPopup();
            clickTimer.current = null;
          }, 220);
        },
        dblclick: (e) => {
          if (clickTimer.current) {
            clearTimeout(clickTimer.current);
            clickTimer.current = null;
          }
          // Останавливаем всплытие чтобы Leaflet не зумировал карту по dblclick
          e.originalEvent.stopPropagation();
          e.target.closePopup();
          onOpenDetails(place);
        },
      }}
    >
      <Popup maxWidth={240} closeButton={false}>
        <MarkerTooltip place={place} onOpenDetails={() => onOpenDetails(place)} />
      </Popup>
    </Marker>
  );
};

export default PlaceMarker;
