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

  async logout() {
    try {
      if (apiClient.getToken()) {
        await apiClient.post<void>('/auth/logout');
      }
    } catch {
      // Always clear the local session, even when the API is unreachable.
    } finally {
      apiClient.setToken(null);
    }
  }
};
