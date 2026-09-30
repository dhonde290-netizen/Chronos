/**
 * Types representing backend API responses and requests.
 */

export interface TokenResponse {
  access_token: string;
  token_type: string;
  role: string;
  officer_id: string;
  badge_number: string;
}

export interface ApiError {
  status: number;
  message: string;
  detail?: string;
}
