import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { ToastProvider } from '../contexts/ToastContext';

const mockLogin = vi.fn();
const mockRegister = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    login: mockLogin,
    register: mockRegister,
    settings: {
      municipality_name: 'Municipality of Tagoloan',
      municipal_review_enabled: true,
      assistance_requests_enabled: true,
      advisory_disclaimer: 'Advisory only.',
      municipal_disclaimer: 'Not an official permit.',
      support_notice: 'Support notice.',
      barangays: ['Poblacion', 'Baluarte'],
    },
  }),
  getHomePathForRole: (role: string) =>
    role === 'admin' ? '/admin/dashboard' : role === 'municipal_personnel' ? '/municipal/dashboard' : '/entrepreneur/dashboard',
}));

describe('Auth Forms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits credentials on LoginPage and renders backend errors cleanly', async () => {
    mockLogin.mockRejectedValueOnce(new Error('The provided credentials are incorrect.'));
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'WrongPass123');
      expect(screen.getByRole('alert')).toHaveTextContent(/incorrect/i);
    });
  });

  it('validates password confirmation mismatch on RegisterPage before submitting', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ToastProvider>
          <RegisterPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/full name/i), 'Maria Santos');
    await user.type(screen.getByLabelText(/email address/i), 'maria@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Different123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/does not match/i);
    expect(mockRegister).not.toHaveBeenCalled();
  });
});
