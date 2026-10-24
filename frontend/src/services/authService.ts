import { apiClient } from '../lib/apiClient';
import type { TokenResponse } from '../types/api.types';

export interface LoginCredentials {
  officer_id: string;
  badge_number: string;
  role: string;
  passcode: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    const payload = {
      ...credentials,
      role: credentials.role.toUpperCase(),
    };
    const response = await apiClient.post<TokenResponse>('/auth/token', payload);
    apiClient.setToken(response.access_token);
    return response;
  },

  logout() {
    apiClient.setToken(null);
  }
};
