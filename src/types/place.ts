export type PlaceCategory = 'nature' | 'historical' | 'recreation' | 'food' | 'other';

export interface PlaceCoordinates {
  lat: number;
  lng: number;
}

export interface Place {
  id: number;
  name: string;
  description: string;
  category: PlaceCategory;
  coordinates: PlaceCoordinates;
  averageRating: number;
  reviewCount: number;
  photos: string[];
  createdAt: string;
  createdBy: string;
}

export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  nature: 'Природный объект',
  historical: 'Историческое место',
  recreation: 'Зона отдыха',
  food: 'Еда и напитки',
  other: 'Другое',
};
