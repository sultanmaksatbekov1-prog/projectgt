// ─── Типы точно по OpenAPI схеме ─────────────────────────────────────────────

export interface ApiPhoto {
  id: number;
  image: string;       // URI
  place: number | null;
  review: number | null;
  created_at: string;
}

export interface ApiPlace {
  id: number;
  name: string;
  description: string;
  category: 'nature' | 'historical' | 'recreation' | 'food' | 'other';
  latitude: number;
  longitude: number;
  average_rating: string;   // readOnly, приходит строкой "4.80"
  review_count: string;     // readOnly, строка "143"
  photos: ApiPhoto[];
  created_by: number | null;
  created_at: string;
}

export interface ApiReview {
  id: number;
  place: number;
  author: number;
  author_name: string;
  author_avatar: string;
  rating: number;           // 1–5
  text: string;
  visit_date: string;       // "YYYY-MM-DD"
  likes_count: number;
  photos: ApiPhoto[];
  created_at: string;
}

export interface ApiUser {
  id: number;
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

// ─── Тела запросов ────────────────────────────────────────────────────────────

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

export interface ReviewCreatePayload {
  place: number;
  rating: number;
  text: string;
  visit_date: string;
}
