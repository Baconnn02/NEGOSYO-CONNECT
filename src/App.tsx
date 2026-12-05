import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NetworkProvider } from './contexts/NetworkContext';
import { ToastProvider } from './contexts/ToastContext';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './routes/RouteGuards';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';
import { GoogleCallbackPage } from './pages/public/GoogleCallbackPage';

const NotificationsPage = lazy(() =>
  import('./pages/shared/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
);
const EntrepreneurDashboardPage = lazy(() =>
  import('./pages/entrepreneur/EntrepreneurDashboardPage').then((m) => ({ default: m.EntrepreneurDashboardPage })),
);
const EntrepreneurProfilePage = lazy(() =>
  import('./pages/entrepreneur/EntrepreneurProfilePage').then((m) => ({ default: m.EntrepreneurProfilePage })),
);
const BusinessIdeasPage = lazy(() =>
  import('./pages/entrepreneur/BusinessIdeasPage').then((m) => ({ default: m.BusinessIdeasPage })),
);
const BusinessIdeaFormPage = lazy(() =>
  import('./pages/entrepreneur/BusinessIdeaFormPage').then((m) => ({ default: m.BusinessIdeaFormPage })),
);
const IdeaEvaluationPage = lazy(() =>
  import('./pages/entrepreneur/IdeaEvaluationPage').then((m) => ({ default: m.IdeaEvaluationPage })),
);
const BusinessPlansPage = lazy(() =>
  import('./pages/entrepreneur/BusinessPlansPage').then((m) => ({ default: m.BusinessPlansPage })),
);
const PlanGeneratorPage = lazy(() =>
  import('./pages/entrepreneur/PlanGeneratorPage').then((m) => ({ default: m.PlanGeneratorPage })),
);
const BusinessPlanEditorPage = lazy(() =>
  import('./pages/entrepreneur/BusinessPlanEditorPage').then((m) => ({ default: m.BusinessPlanEditorPage })),
);
const BusinessPlanPreviewPage = lazy(() =>
  import('./pages/entrepreneur/BusinessPlanPreviewPage').then((m) => ({ default: m.BusinessPlanPreviewPage })),
);
const AssistanceRequestsPage = lazy(() =>
  import('./pages/entrepreneur/AssistanceRequestsPage').then((m) => ({ default: m.AssistanceRequestsPage })),
);
const TrainingProgramsPage = lazy(() =>
  import('./pages/entrepreneur/TrainingProgramsPage').then((m) => ({ default: m.TrainingProgramsPage })),
);

const MunicipalDashboardPage = lazy(() =>
  import('./pages/municipal/MunicipalDashboardPage').then((m) => ({ default: m.MunicipalDashboardPage })),
);
const ReviewQueuePage = lazy(() =>
  import('./pages/municipal/ReviewQueuePage').then((m) => ({ default: m.ReviewQueuePage })),
);
const PlanReviewDetailPage = lazy(() =>
  import('./pages/municipal/PlanReviewDetailPage').then((m) => ({ default: m.PlanReviewDetailPage })),
);
const MunicipalAssistancePage = lazy(() =>
  import('./pages/municipal/MunicipalAssistancePage').then((m) => ({ default: m.MunicipalAssistancePage })),
);
const TrainingManagementPage = lazy(() =>
  import('./pages/municipal/TrainingManagementPage').then((m) => ({ default: m.TrainingManagementPage })),
);
const ReportsPage = lazy(() =>
  import('./pages/municipal/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const UserManagementPage = lazy(() =>
  import('./pages/admin/UserManagementPage').then((m) => ({ default: m.UserManagementPage })),
);
const CategoryManagementPage = lazy(() =>
  import('./pages/admin/CategoryManagementPage').then((m) => ({ default: m.CategoryManagementPage })),
);
const AiReferencesPage = lazy(() =>
  import('./pages/admin/AiReferencesPage').then((m) => ({ default: m.AiReferencesPage })),
);
const SystemSettingsPage = lazy(() =>
  import('./pages/admin/SystemSettingsPage').then((m) => ({ default: m.SystemSettingsPage })),
);
const ActivityLogsPage = lazy(() =>
  import('./pages/admin/ActivityLogsPage').then((m) => ({ default: m.ActivityLogsPage })),
);

function RouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="h-7 w-7 rounded-full border-2 border-brand-700 border-t-transparent animate-spin" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <NetworkProvider>
        <ToastProvider>
          <AuthProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />

                {/* Shared Authenticated Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/notifications" element={<NotificationsPage />} />
                  </Route>
                </Route>

                {/* Entrepreneur Routes */}
                <Route element={<ProtectedRoute allowedRoles={['entrepreneur', 'admin']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/entrepreneur/dashboard" element={<EntrepreneurDashboardPage />} />
                    <Route path="/entrepreneur/profile" element={<EntrepreneurProfilePage />} />
                    <Route path="/entrepreneur/ideas" element={<BusinessIdeasPage />} />
                    <Route path="/entrepreneur/ideas/new" element={<BusinessIdeaFormPage />} />
                    <Route path="/entrepreneur/ideas/:id/edit" element={<BusinessIdeaFormPage />} />
                    <Route path="/entrepreneur/ideas/:id/evaluation" element={<IdeaEvaluationPage />} />
                    <Route path="/entrepreneur/plans" element={<BusinessPlansPage />} />
                    <Route path="/entrepreneur/plans/generate" element={<PlanGeneratorPage />} />
                    <Route path="/entrepreneur/plans/:id" element={<BusinessPlanEditorPage />} />
                    <Route path="/entrepreneur/plans/:id/preview" element={<BusinessPlanPreviewPage />} />
                    <Route path="/entrepreneur/assistance" element={<AssistanceRequestsPage />} />
                    <Route path="/entrepreneur/trainings" element={<TrainingProgramsPage />} />
                  </Route>
                </Route>

                {/* Municipal Personnel & Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={['municipal_personnel', 'admin']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/municipal/dashboard" element={<MunicipalDashboardPage />} />
                    <Route path="/municipal/reviews" element={<ReviewQueuePage />} />
                    <Route path="/municipal/reviews/:id" element={<PlanReviewDetailPage />} />
                    <Route path="/municipal/assistance" element={<MunicipalAssistancePage />} />
                    <Route path="/municipal/trainings" element={<TrainingManagementPage />} />
                    <Route path="/municipal/reports" element={<ReportsPage />} />
                  </Route>
                </Route>

                {/* Administrator Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    <Route path="/admin/users" element={<UserManagementPage />} />
                    <Route path="/admin/categories" element={<CategoryManagementPage />} />
                    <Route path="/admin/ai-references" element={<AiReferencesPage />} />
                    <Route path="/admin/settings" element={<SystemSettingsPage />} />
                    <Route path="/admin/activity-logs" element={<ActivityLogsPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </ToastProvider>
      </NetworkProvider>
    </BrowserRouter>
  );
}

export default App;
