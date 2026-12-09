const DEFAULT_PRODUCTION_API_ORIGIN = 'https://chronos-backend-dzmn.onrender.com';
const REQUEST_TIMEOUT_MS = 45000;

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
const configuredOrigin = configuredApiUrl?.replace(/\/api\/v1$/i, '');

export const API_ORIGIN = configuredOrigin
  ? configuredOrigin
  : (import.meta.env.DEV ? 'http://localhost:8000' : DEFAULT_PRODUCTION_API_ORIGIN);

export const API_BASE_URL = `${API_ORIGIN}/api/v1`;

class ApiClient {
  getToken(): string | null {
    return sessionStorage.getItem('chronos_token');
  }

  setToken(token: string | null) {
    if (token) {
      sessionStorage.setItem('chronos_token', token);
    } else {
      sessionStorage.removeItem('chronos_token');
    }
  }

  async pingHealth(timeoutMs = 15000): Promise<boolean> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${API_ORIGIN}/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!API_BASE_URL) {
      throw new Error('Backend is not configured. Set VITE_API_BASE_URL to the deployed backend API URL in the frontend hosting environment.');
    }
    const headers = new Headers(options.headers);
    
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const token = this.getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const controller = new AbortController();
    const externalSignal = options.signal;
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const config: RequestInit = {
      ...options,
      headers,
      signal: controller.signal,
    };

    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    } catch (err: any) {
      if (timedOut) {
        const timeoutErr = new Error('Connection to the Render backend timed out. The server may be waking up from sleep.') as any;
        timeoutErr.isTimeout = true;
        throw timeoutErr;
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }

    if (response.status === 401 && endpoint !== '/auth/token' && endpoint !== '/auth/logout') {
      window.dispatchEvent(new Event('chronos:unauthorized'));
    }
    
    if (!response.ok) {
      let errorDetail = 'An unexpected error occurred';
      try {
        const errorData = await response.json();
        errorDetail = errorData.detail || errorDetail;
      } catch {
        // Response is not JSON or parsing failed
      }
      
      const error = new Error(errorDetail) as any;
      error.status = response.status;
      error.detail = errorDetail;
      throw error;
    }
    
    // Handle empty responses
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json() as T;
  }

  async get<T>(endpoint: string, options?: RequestInit) {
    return this.fetch<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.fetch<T>(endpoint, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined });
  }

  async put<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.fetch<T>(endpoint, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined });
  }

  async delete<T>(endpoint: string, options?: RequestInit) {
    return this.fetch<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
