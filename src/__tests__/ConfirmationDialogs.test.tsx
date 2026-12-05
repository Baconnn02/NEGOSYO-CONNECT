import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UserManagementPage } from '../pages/admin/UserManagementPage';
import { TrainingProgramsPage } from '../pages/entrepreneur/TrainingProgramsPage';
import { ToastProvider } from '../contexts/ToastContext';

const mockUsersList = vi.fn();
const mockUpdateUser = vi.fn();
const mockTrainingsList = vi.fn();
const mockMyRegistrations = vi.fn();
const mockCancelTraining = vi.fn();

vi.mock('../api/endpoints', () => ({
  adminApi: {
    users: (...args: unknown[]) => mockUsersList(...args),
    updateUser: (...args: unknown[]) => mockUpdateUser(...args),
    createUser: vi.fn(),
  },
  trainingsApi: {
    list: (...args: unknown[]) => mockTrainingsList(...args),
    myRegistrations: (...args: unknown[]) => mockMyRegistrations(...args),
    cancel: (...args: unknown[]) => mockCancelTraining(...args),
    register: vi.fn(),
  },
}));

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Admin', role: 'admin' },
    settings: { municipality_name: 'Municipality of Tagoloan', barangays: ['Poblacion'] },
  }),
}));

describe('Confirmation Dialogs for Consequential Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requires confirmation before deactivating a user account', async () => {
    mockUsersList.mockResolvedValue({
      data: [
        {
          id: 2,
          name: 'Juan Dela Cruz',
          email: 'juan@example.com',
          role: 'entrepreneur',
          role_label: 'Entrepreneur',
          is_active: true,
          last_login_at: null,
        },
      ],
    });
    mockUpdateUser.mockResolvedValueOnce({ message: 'Updated.' });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <UserManagementPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    const deactivateBtn = await screen.findByRole('button', { name: /^deactivate$/i });
    await user.click(deactivateBtn);

    // Modal appears, API not yet called
    expect(screen.getByText(/Deactivate User Account\?/i)).toBeInTheDocument();
    expect(mockUpdateUser).not.toHaveBeenCalled();

    // Confirm triggers real backend API call
    await user.click(screen.getByRole('button', { name: /deactivate account/i }));
    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith(2, { is_active: false });
    });
  });

  it('requires confirmation before cancelling a training registration', async () => {
    mockTrainingsList.mockResolvedValue({
      data: [
        {
          id: 10,
          title: 'Bookkeeping Workshop',
          description: 'Learn basic small business bookkeeping.',
          trainer_name: 'Facilitator',
          location: 'Tagoloan Center',
          schedule_start: '2026-12-20T09:00:00Z',
          schedule_end: '2026-12-20T12:00:00Z',
          capacity: 30,
          registered_count: 5,
          slots_remaining: 25,
          status: 'published',
          my_registration: { id: 99, training_program_id: 10, user_id: 3, status: 'registered', registered_at: '2026-12-01T00:00:00Z' },
          created_at: '2026-12-01T00:00:00Z',
        },
      ],
    });
    mockMyRegistrations.mockResolvedValue([]);
    mockCancelTraining.mockResolvedValueOnce({ message: 'Training registration cancelled.' });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <TrainingProgramsPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    const cancelBtn = await screen.findByRole('button', { name: /cancel registration/i });
    await user.click(cancelBtn);

    expect(screen.getByText(/Cancel Training Registration\?/i)).toBeInTheDocument();
    expect(mockCancelTraining).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /yes, cancel registration/i }));
    await waitFor(() => {
      expect(mockCancelTraining).toHaveBeenCalledWith(10);
    });
  });
});
