import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { GoogleCallbackPage } from '../pages/public/GoogleCallbackPage';
import { ToastProvider } from '../contexts/ToastContext';

const mockLoginWithGoogleCode = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    loginWithGoogleCode: mockLoginWithGoogleCode,
    settings: {
      municipality_name: 'Municipality of Tagoloan',
      barangays: ['Poblacion'],
    },
  }),
  getHomePathForRole: (role: string) =>
    role === 'admin' ? '/admin/dashboard' : role === 'municipal_personnel' ? '/municipal/dashboard' : '/entrepreneur/dashboard',
}));

describe('Google Sign-In UI & Callback Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Continue with Google button on LoginPage and RegisterPage', () => {
    const { unmount } = render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <ToastProvider>
          <RegisterPage />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
  });

  it('displays clear error message when Google OAuth is cancelled or account disabled', () => {
    render(
      <MemoryRouter initialEntries={['/auth/google/callback?error=cancelled']}>
        <ToastProvider>
          <Routes>
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/cancelled/i);
    expect(mockLoginWithGoogleCode).not.toHaveBeenCalled();
  });

  it('exchanges single-use authorization code and redirects to role dashboard', async () => {
    mockLoginWithGoogleCode.mockResolvedValueOnce({
      id: 5,
      name: 'Ana Entrepreneur',
      role: 'entrepreneur',
    });

    render(
      <MemoryRouter initialEntries={['/auth/google/callback?code=valid-single-use-code-12345678901234567890']}>
        <ToastProvider>
          <Routes>
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
            <Route path="/entrepreneur/dashboard" element={<div>Entrepreneur Dashboard Destination</div>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(mockLoginWithGoogleCode).toHaveBeenCalledWith('valid-single-use-code-12345678901234567890');
      expect(screen.getByText('Entrepreneur Dashboard Destination')).toBeInTheDocument();
    });
  });
});
