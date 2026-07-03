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

export interface ApiUser {
  id: string | number;
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}
