import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AUTH_TOKEN_KEY } from '../api/client';
import { authApi, publicApi } from '../api/endpoints';
import type { PublicSettings, User } from '../types';

const DEFAULT_SETTINGS: PublicSettings = {
  municipality_name: 'Municipality of Tagoloan',
  municipal_review_enabled: true,
  assistance_requests_enabled: true,
  advisory_disclaimer:
    'AI evaluations and generated business plans are advisory drafts intended to support planning. They do not guarantee business profitability, loan approval, or legal compliance.',
  municipal_disclaimer:
    'Municipal guidance is an optional advisory review workflow and does not constitute official business permit issuance, municipal endorsement, or loan approval.',
  support_notice:
    'Entrepreneurship planning support platform for the Municipality of Tagoloan. Municipal review workflows are optional and configurable.',
  barangays: [
    'Baluarte',
    'Casinglot',
    'Gracia',
    'Mohon',
    'Natumolan',
    'Poblacion',
    'Rosario',
    'Santa Ana',
    'Santa Cruz',
    'Sugbongcogon',
  ],
};

interface AuthContextValue {
  user: User | null;
  settings: PublicSettings;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogleCode: (code: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    barangay?: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setPublicSettings: (next: PublicSettings) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const data = await authApi.me();
      setUser(data.user);
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        if (token) {
          const data = await authApi.me();
          if (active) {
            setUser(data.user);
            if (data.settings) setSettings(data.settings);
          }
        } else {
          const pub = await publicApi.getConfig();
          if (active && pub.settings) {
            setSettings(pub.settings);
          }
        }
      } catch {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    void bootstrap();

    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await authApi.login({ email, password });
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
    if (data.settings) setSettings(data.settings);
    return data.user;
  };

  const loginWithGoogleCode = useCallback(async (code: string): Promise<User> => {
    const data = await authApi.exchangeGoogleCode(code);
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
    if (data.settings) setSettings(data.settings);
    return data.user;
  }, []);

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    barangay?: string;
    phone?: string;
  }): Promise<User> => {
    const data = await authApi.register(payload);
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore if token already expired
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        loading,
        login,
        loginWithGoogleCode,
        register,
        logout,
        refreshUser,
        setPublicSettings: setSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export function getHomePathForRole(role: User['role']): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'municipal_personnel':
      return '/municipal/dashboard';
    default:
      return '/entrepreneur/dashboard';
  }
}
