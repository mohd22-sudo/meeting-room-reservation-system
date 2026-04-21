export type UserRole = "user" | "admin";

export interface LoginResponse {
  access_token: string;
  token_type: string;
  role: UserRole;
  name: string;
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}