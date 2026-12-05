import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { BusinessIdeaFormPage } from '../pages/entrepreneur/BusinessIdeaFormPage';
import { IdeaEvaluationPage } from '../pages/entrepreneur/IdeaEvaluationPage';
import { ToastProvider } from '../contexts/ToastContext';

const mockCreateIdea = vi.fn();
const mockGetIdea = vi.fn();
const mockGetCategories = vi.fn();
let mockIsOnline = true;

vi.mock('../api/endpoints', () => ({
  publicApi: {
    getCategories: (...args: unknown[]) => mockGetCategories(...args),
  },
  ideasApi: {
    create: (...args: unknown[]) => mockCreateIdea(...args),
    get: (...args: unknown[]) => mockGetIdea(...args),
    evaluate: vi.fn(),
  },
}));

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Juan', role: 'entrepreneur' },
    settings: {
      municipality_name: 'Municipality of Tagoloan',
      advisory_disclaimer: 'Advisory drafts only — verify locally.',
      municipal_disclaimer: 'Optional guidance only.',
      barangays: ['Poblacion'],
    },
  }),
}));

vi.mock('../contexts/NetworkContext', () => ({
  useNetworkStatus: () => ({ isOnline: mockIsOnline }),
}));

describe('Business Idea & AI Evaluation Flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsOnline = true;
    mockGetCategories.mockResolvedValue([
      { id: 1, name: 'Food & Beverage', slug: 'food-beverage', description: null, is_active: true, sort_order: 1 },
    ]);
  });

  it('submits a valid new business idea through BusinessIdeaFormPage', async () => {
    mockCreateIdea.mockResolvedValueOnce({
      data: { id: 42 },
      message: 'Saved.',
    });
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/entrepreneur/ideas/new']}>
        <ToastProvider>
          <Routes>
            <Route path="/entrepreneur/ideas/new" element={<BusinessIdeaFormPage />} />
            <Route path="/entrepreneur/ideas/:id/evaluation" element={<div>Evaluation Route</div>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    await screen.findByRole('option', { name: 'Food & Beverage' });
    await user.type(screen.getByLabelText(/business name/i), 'Tagoloan Kakanin Stall');
    await user.type(
      screen.getByLabelText(/business concept description/i),
      'Fresh daily kakanin and brewed coffee stall for local commuters and families.',
    );
    await user.type(screen.getByLabelText(/products or services/i), 'Puto cheese, kutsinta, and bilao trays');
    await user.type(screen.getByLabelText(/proposed location/i), 'Poblacion Public Market, Tagoloan');
    await user.type(screen.getByLabelText(/estimated starting capital/i), '30000');
    await user.type(screen.getByLabelText(/target customers/i), 'Daily commuters and neighborhood households');
    await user.type(screen.getByLabelText(/goals/i), 'Build reliable daily sales within 3 months');

    await user.click(screen.getByRole('button', { name: /submit business idea/i }));

    await waitFor(() => {
      expect(mockCreateIdea).toHaveBeenCalledWith(
        expect.objectContaining({
          business_name: 'Tagoloan Kakanin Stall',
          category_id: 1,
          estimated_capital: 30000,
        }),
      );
    });
  });

  it('disables AI evaluation button and warns user honestly when offline', async () => {
    mockIsOnline = false;
    mockGetIdea.mockResolvedValueOnce({
      id: 7,
      user_id: 1,
      category_id: 1,
      business_name: 'Offline Test Venture',
      description: 'Testing honest offline behavior for AI evaluation.',
      products_services: 'Local goods',
      proposed_location: 'Poblacion, Tagoloan',
      estimated_capital: 20000,
      target_customers: 'Local buyers',
      business_goals: 'Grow steadily',
      status: 'submitted',
      category: { id: 1, name: 'Food & Beverage' },
      evaluations: [],
      latest_evaluation: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    render(
      <MemoryRouter initialEntries={['/entrepreneur/ideas/7/evaluation']}>
        <ToastProvider>
          <Routes>
            <Route path="/entrepreneur/ideas/:id/evaluation" element={<IdeaEvaluationPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    await screen.findByText('Offline Test Venture');
    expect(screen.getByText(/Internet Connection Required for AI/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^run ai evaluation$/i })).toBeDisabled();
  });
});
