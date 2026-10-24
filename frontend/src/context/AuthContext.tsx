import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { TokenResponse } from '../types/api.types';
import { authService, type LoginCredentials } from '../services/authService';
import { apiClient } from '../lib/apiClient';

interface AuthState {
  isAuthenticated: boolean;
  user: Omit<TokenResponse, 'access_token' | 'token_type'> | null;
  role: string | null;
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
    const storedRole = sessionStorage.getItem('chronos_role');
    if (token) {
      const decoded = parseJwt(token);
      if (decoded && decoded.exp * 1000 > Date.now()) {
        return {
          officer_id: decoded.sub,
          role: storedRole || (decoded.role ? decoded.role.toLowerCase() : 'lead_detective'),
          badge_number: decoded.badge_number
        };
      } else {
        apiClient.setToken(null);
        sessionStorage.removeItem('chronos_role');
        sessionStorage.removeItem('chronos_user');
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      const activeRole = (credentials.role || response.role).toLowerCase();
      const authUser = {
        role: activeRole,
        officer_id: response.officer_id,
        badge_number: response.badge_number,
      };
      setUser(authUser);
      sessionStorage.setItem('chronos_role', activeRole);
      sessionStorage.setItem('chronos_user', JSON.stringify(authUser));
    } finally {
      setIsLoading(false);
    }
  };

  const loginOffline = (role = 'lead_detective') => {
    const activeRole = role.toLowerCase();
    const authUser = {
      role: activeRole,
      officer_id: 'OFF-8821',
      badge_number: '7749',
    };
    setUser(authUser);
    sessionStorage.setItem('chronos_role', activeRole);
    sessionStorage.setItem('chronos_user', JSON.stringify(authUser));
  };

  const logout = () => {
    sessionStorage.removeItem('chronos_case_selected');
    authService.logout();
    sessionStorage.removeItem('chronos_role');
    sessionStorage.removeItem('chronos_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, role: user?.role || null, login, loginOffline, logout, isLoading }}>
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
