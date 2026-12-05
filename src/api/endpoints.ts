import { apiClient } from './client';
import type {
  ActivityLog,
  AiEvaluation,
  AiReferenceDocument,
  AppNotification,
  AssistanceRequest,
  BusinessCategory,
  BusinessIdea,
  BusinessPlan,
  EntrepreneurProfile,
  PaginatedResponse,
  PublicSettings,
  SystemSettingItem,
  TrainingProgram,
  TrainingRegistration,
  User,
} from '../types';

export const publicApi = {
  getConfig: async () => {
    const { data } = await apiClient.get<{ settings: PublicSettings; categories: BusinessCategory[] }>('/public/config');
    return data;
  },
  getCategories: async (includeInactive = false) => {
    const { data } = await apiClient.get<{ data: BusinessCategory[] }>('/categories', {
      params: includeInactive ? { include_inactive: 1 } : {},
    });
    return data.data;
  },
};

export const authApi = {
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    barangay?: string;
    phone?: string;
  }) => {
    const { data } = await apiClient.post<{ token: string; user: User; message: string }>('/auth/register', payload);
    return data;
  },
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<{ token: string; user: User; settings: PublicSettings; message: string }>('/auth/login', payload);
    return data;
  },
  me: async () => {
    const { data } = await apiClient.get<{ user: User; settings: PublicSettings }>('/auth/me');
    return data;
  },
  logout: async () => {
    await apiClient.post('/auth/logout');
  },
  updateAccount: async (payload: { name: string; email: string }) => {
    const { data } = await apiClient.put<{ user: User; message: string }>('/auth/account', payload);
    return data;
  },
  updatePassword: async (payload: { current_password: string; password: string; password_confirmation: string }) => {
    const { data } = await apiClient.put<{ message: string }>('/auth/password', payload);
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return data;
  },
  resetPassword: async (payload: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => {
    const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload);
    return data;
  },
  exchangeGoogleCode: async (code: string) => {
    const { data } = await apiClient.post<{
      token: string;
      user: User;
      settings: PublicSettings;
      message: string;
    }>('/auth/google/exchange', { code });
    return data;
  },
};

export const profileApi = {
  get: async () => {
    const { data } = await apiClient.get<{ profile: EntrepreneurProfile }>('/profile');
    return data.profile;
  },
  update: async (payload: Partial<EntrepreneurProfile>) => {
    const { data } = await apiClient.put<{ profile: EntrepreneurProfile; message: string }>('/profile', payload);
    return data;
  },
};

export const ideasApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<BusinessIdea>>('/ideas', { params });
    return data;
  },
  get: async (id: number | string) => {
    const { data } = await apiClient.get<{ data: BusinessIdea }>(`/ideas/${id}`);
    return data.data;
  },
  create: async (payload: Record<string, unknown>) => {
    const { data } = await apiClient.post<{ data: BusinessIdea; message: string }>('/ideas', payload);
    return data;
  },
  update: async (id: number | string, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: BusinessIdea; message: string }>(`/ideas/${id}`, payload);
    return data;
  },
  archive: async (id: number | string) => {
    const { data } = await apiClient.post<{ data: BusinessIdea; message: string }>(`/ideas/${id}/archive`);
    return data;
  },
  remove: async (id: number | string) => {
    const { data } = await apiClient.delete<{ message: string }>(`/ideas/${id}`);
    return data;
  },
  evaluate: async (id: number | string) => {
    const { data } = await apiClient.post<{ data: AiEvaluation; message: string }>(`/ideas/${id}/evaluate`);
    return data;
  },
  generatePlan: async (id: number | string, additional_context?: string) => {
    const { data } = await apiClient.post<{ data: BusinessPlan; message: string }>(`/ideas/${id}/generate-plan`, {
      additional_context,
    });
    return data;
  },
};

export const plansApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<BusinessPlan>>('/plans', { params });
    return data;
  },
  get: async (id: number | string) => {
    const { data } = await apiClient.get<{ data: BusinessPlan }>(`/plans/${id}`);
    return data.data;
  },
  createManual: async (business_idea_id: number, title?: string) => {
    const { data } = await apiClient.post<{ data: BusinessPlan; message: string }>('/plans', {
      business_idea_id,
      title,
    });
    return data;
  },
  update: async (id: number | string, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: BusinessPlan; message: string }>(`/plans/${id}`, payload);
    return data;
  },
  restoreVersion: async (planId: number | string, versionId: number) => {
    const { data } = await apiClient.post<{ data: BusinessPlan; message: string }>(
      `/plans/${planId}/versions/${versionId}/restore`,
    );
    return data;
  },
  submitForGuidance: async (planId: number | string, payload: { notes?: string; disclaimer_acknowledged: boolean }) => {
    const { data } = await apiClient.post<{ data: BusinessPlan; message: string }>(
      `/plans/${planId}/submit-guidance`,
      payload,
    );
    return data;
  },
  remove: async (id: number | string) => {
    const { data } = await apiClient.delete<{ message: string }>(`/plans/${id}`);
    return data;
  },
  downloadPdf: async (id: number | string, filename = 'business-plan.pdf') => {
    const response = await apiClient.get(`/plans/${id}/pdf`, { responseType: 'blob' });
    triggerBlobDownload(response.data, filename);
  },
};

export const assistanceApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<AssistanceRequest>>('/assistance-requests', { params });
    return data;
  },
  create: async (payload: {
    business_plan_id?: number | null;
    request_type: string;
    subject: string;
    details: string;
  }) => {
    const { data } = await apiClient.post<{ data: AssistanceRequest; message: string }>('/assistance-requests', payload);
    return data;
  },
  update: async (id: number, payload: { status: string; response_notes?: string }) => {
    const { data } = await apiClient.put<{ data: AssistanceRequest; message: string }>(
      `/assistance-requests/${id}`,
      payload,
    );
    return data;
  },
};

export const trainingsApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<TrainingProgram>>('/trainings', { params });
    return data;
  },
  myRegistrations: async () => {
    const { data } = await apiClient.get<{ data: TrainingRegistration[] }>('/trainings/my-registrations');
    return data.data;
  },
  create: async (payload: Record<string, unknown>) => {
    const { data } = await apiClient.post<{ data: TrainingProgram; message: string }>('/trainings', payload);
    return data;
  },
  update: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: TrainingProgram; message: string }>(`/trainings/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    const { data } = await apiClient.delete<{ message: string }>(`/trainings/${id}`);
    return data;
  },
  register: async (id: number) => {
    const { data } = await apiClient.post<{ data: TrainingRegistration; message: string }>(`/trainings/${id}/register`);
    return data;
  },
  cancel: async (id: number) => {
    const { data } = await apiClient.post<{ message: string }>(`/trainings/${id}/cancel`);
    return data;
  },
  registrations: async (id: number) => {
    const { data } = await apiClient.get<{ data: TrainingRegistration[] }>(`/trainings/${id}/registrations`);
    return data.data;
  },
  updateAttendance: async (trainingId: number, registrationId: number, payload: { status: string; notes?: string }) => {
    const { data } = await apiClient.put<{ data: TrainingRegistration; message: string }>(
      `/trainings/${trainingId}/registrations/${registrationId}`,
      payload,
    );
    return data;
  },
};

export const notificationsApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<AppNotification>>('/notifications', { params });
    return data;
  },
  markRead: async (id: number) => {
    await apiClient.post(`/notifications/${id}/read`);
  },
  markAllRead: async () => {
    await apiClient.post('/notifications/read-all');
  },
};

export const municipalApi = {
  dashboard: async () => {
    const { data } = await apiClient.get('/dashboard/municipal');
    return data;
  },
  reviews: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<BusinessPlan>>('/municipal/reviews', { params });
    return data;
  },
  reviewDetail: async (planId: number | string) => {
    const { data } = await apiClient.get<{ data: BusinessPlan; latest_evaluation: AiEvaluation | null }>(
      `/municipal/reviews/${planId}`,
    );
    return data;
  },
  submitReview: async (
    planId: number | string,
    payload: { status: string; comments: string; recommendations?: string },
  ) => {
    const { data } = await apiClient.post<{ data: BusinessPlan; message: string }>(
      `/municipal/reviews/${planId}`,
      payload,
    );
    return data;
  },
  reportSummary: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get('/reports/summary', { params });
    return data;
  },
  exportReport: async (format: 'csv' | 'pdf', params?: Record<string, string | number>) => {
    const response = await apiClient.get('/reports/export', {
      params: { ...params, format },
      responseType: 'blob',
    });
    triggerBlobDownload(response.data, `negosyoconnect-report.${format}`);
  },
};

export const dashboardApi = {
  entrepreneur: async () => {
    const { data } = await apiClient.get('/dashboard/entrepreneur');
    return data;
  },
  admin: async () => {
    const { data } = await apiClient.get('/admin/dashboard');
    return data;
  },
};

export const adminApi = {
  users: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<User>>('/admin/users', { params });
    return data;
  },
  createUser: async (payload: Record<string, unknown>) => {
    const { data } = await apiClient.post<{ data: User; message: string }>('/admin/users', payload);
    return data;
  },
  updateUser: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: User; message: string }>(`/admin/users/${id}`, payload);
    return data;
  },
  createCategory: async (payload: Record<string, unknown>) => {
    const { data } = await apiClient.post<{ data: BusinessCategory; message: string }>('/admin/categories', payload);
    return data;
  },
  updateCategory: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: BusinessCategory; message: string }>(
      `/admin/categories/${id}`,
      payload,
    );
    return data;
  },
  deleteCategory: async (id: number) => {
    const { data } = await apiClient.delete<{ message: string }>(`/admin/categories/${id}`);
    return data;
  },
  aiReferences: async (params?: Record<string, string>) => {
    const { data } = await apiClient.get<{ data: AiReferenceDocument[] }>('/admin/ai-references', { params });
    return data.data;
  },
  createAiReference: async (payload: Record<string, unknown>) => {
    const { data } = await apiClient.post<{ data: AiReferenceDocument; message: string }>(
      '/admin/ai-references',
      payload,
    );
    return data;
  },
  updateAiReference: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await apiClient.put<{ data: AiReferenceDocument; message: string }>(
      `/admin/ai-references/${id}`,
      payload,
    );
    return data;
  },
  deleteAiReference: async (id: number) => {
    const { data } = await apiClient.delete<{ message: string }>(`/admin/ai-references/${id}`);
    return data;
  },
  settings: async () => {
    const { data } = await apiClient.get<{ data: SystemSettingItem[] }>('/admin/settings');
    return data.data;
  },
  updateSettings: async (settings: Array<{ key: string; value: unknown }>) => {
    const { data } = await apiClient.put<{ message: string; public_settings: PublicSettings }>('/admin/settings', {
      settings,
    });
    return data;
  },
  activityLogs: async (params?: Record<string, string | number>) => {
    const { data } = await apiClient.get<PaginatedResponse<ActivityLog>>('/admin/activity-logs', { params });
    return data;
  },
};

function triggerBlobDownload(blobData: BlobPart, filename: string) {
  const blob = new Blob([blobData]);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
