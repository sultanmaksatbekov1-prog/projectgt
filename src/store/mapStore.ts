import { create } from 'zustand';
import type { ApiPlace } from '../types/api';

interface PendingCoords {
  lat: number;
  lng: number;
}

interface MapState {
  selectedPlace: ApiPlace | null;
  sidebarOpen: boolean;
  isAddingPlace: boolean;
  pendingCoords: PendingCoords | null;
  searchQuery: string;
  userLocation: PendingCoords | null;

  selectPlace: (place: ApiPlace) => void;
  closeSidebar: () => void;
  setAddingPlace: (active: boolean) => void;
  setPendingCoords: (coords: PendingCoords | null) => void;
  setSearchQuery: (q: string) => void;
  setUserLocation: (coords: PendingCoords | null) => void;
}

export const useMapStore = create<MapState>((set) => ({
  selectedPlace: null,
  sidebarOpen: false,
  isAddingPlace: false,
  pendingCoords: null,
  searchQuery: '',
  userLocation: null,

  selectPlace: (place) => set({ selectedPlace: place, sidebarOpen: true }),

  // Сначала закрываем визуально (sidebarOpen: false),
  // затем через 300ms (длительность CSS-анимации) очищаем место.
  closeSidebar: () => {
    set({ sidebarOpen: false });
    setTimeout(() => set({ selectedPlace: null }), 300);
  },

  setAddingPlace: (active) => set({ isAddingPlace: active, pendingCoords: null }),
  setPendingCoords: (coords) => set({ pendingCoords: coords }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setUserLocation: (coords) => set({ userLocation: coords }),
}));
