import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { TokenResponse } from '../types/api.types';
import { authService, type LoginCredentials } from '../services/authService';
import { apiClient } from '../lib/apiClient';

interface AuthState {
  isAuthenticated: boolean;
  user: Omit<TokenResponse, 'access_token' | 'token_type'> | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  loginOffline: (role?: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthState | null>(null);

function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthState['user']>(() => {
    const token = apiClient.getToken();
    if (token) {
      const decoded = parseJwt(token);
      if (decoded && decoded.exp * 1000 > Date.now()) {
        return {
          officer_id: decoded.sub,
          role: decoded.role,
          badge_number: decoded.badge_number
        };
      } else {
        apiClient.setToken(null);
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      setUser({
        role: response.role,
        officer_id: response.officer_id,
        badge_number: response.badge_number,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loginOffline = (role = 'LEAD_DETECTIVE') => {
    setUser({
      role: role,
      officer_id: 'OFF-8821',
      badge_number: '7749',
    });
  };

  const logout = () => {
    sessionStorage.removeItem('chronos_case_selected');
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, login, loginOffline, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
