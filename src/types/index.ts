export type UserRole = 'entrepreneur' | 'municipal_personnel' | 'admin';

export interface PublicSettings {
  municipality_name: string;
  municipal_review_enabled: boolean;
  assistance_requests_enabled: boolean;
  advisory_disclaimer: string;
  municipal_disclaimer: string;
  support_notice: string;
  barangays: string[];
}

export interface EntrepreneurProfile {
  id: number;
  user_id: number;
  phone: string | null;
  barangay: string | null;
  address_details: string | null;
  skills: string[];
  interests: string[];
  business_experience: string | null;
  available_capital: number | null;
  education_level: string | null;
  updated_at?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  role_label: string;
  is_active: boolean;
  email_verified_at?: string | null;
  last_login_at?: string | null;
  created_at?: string;
  profile?: EntrepreneurProfile | null;
  unread_notifications_count?: number;
}

export interface BusinessCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  ideas_count?: number;
}

export interface AiEvaluation {
  id: number;
  business_idea_id: number;
  overall_summary: string | null;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  risks: string[];
  target_market_suggestions: string[];
  missing_information: string[];
  improvement_recommendations: string[];
  potential_challenges: string[];
  advisory_disclaimer: string;
  model_name: string | null;
  prompt_version: string | null;
  status: 'completed' | 'failed';
  error_message: string | null;
  created_at: string;
}

export interface BusinessIdea {
  id: number;
  user_id: number;
  category_id: number;
  business_name: string;
  description: string;
  products_services: string;
  proposed_location: string;
  estimated_capital: number;
  target_customers: string;
  business_goals: string;
  status: 'draft' | 'submitted' | 'evaluated' | 'plan_generated' | 'archived';
  category?: BusinessCategory;
  owner?: { id: number; name: string; barangay?: string | null };
  latest_evaluation?: AiEvaluation | null;
  evaluations?: AiEvaluation[];
  plans_count?: number;
  evaluations_count?: number;
  created_at: string;
  updated_at: string;
}

export interface StartupCostItem {
  item: string;
  amount: number;
  notes: string;
}

export interface MonthlyProjectionItem {
  period: string;
  estimated_revenue: number;
  estimated_expenses: number;
  estimated_net: number;
}

export interface FinancialProjections {
  disclaimer: string;
  assumptions: string[];
  monthly_estimates: MonthlyProjectionItem[];
}

export interface BusinessPlanVersion {
  id: number;
  business_plan_id: number;
  version_number: number;
  change_summary: string | null;
  snapshot: Record<string, unknown>;
  created_by?: { id: number; name: string } | null;
  created_at: string;
}

export interface MunicipalReview {
  id: number;
  business_plan_id: number;
  status: 'submitted' | 'under_review' | 'revision_requested' | 'guidance_provided' | 'closed';
  comments: string | null;
  recommendations: string | null;
  disclaimer_acknowledged: boolean;
  reviewer?: { id: number; name: string; email: string } | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface BusinessPlan {
  id: number;
  business_idea_id: number;
  user_id: number;
  title: string;
  executive_summary: string | null;
  business_description: string | null;
  products_services: string | null;
  target_market: string | null;
  marketing_plan: string | null;
  operational_plan: string | null;
  startup_cost_estimates: StartupCostItem[];
  financial_projections: FinancialProjections;
  risk_analysis: string | null;
  assumptions_notes: string | null;
  status:
    | 'draft'
    | 'submitted_for_guidance'
    | 'under_review'
    | 'revision_requested'
    | 'guidance_provided'
    | 'closed';
  current_version: number;
  model_name: string | null;
  submitted_at: string | null;
  idea?: {
    id: number;
    business_name: string;
    proposed_location: string;
    estimated_capital: number;
    category: string | null;
  };
  owner?: {
    id: number;
    name: string;
    email: string;
    barangay?: string | null;
  };
  versions?: BusinessPlanVersion[];
  reviews?: MunicipalReview[];
  latest_review?: MunicipalReview | null;
  created_at: string;
  updated_at: string;
}

export interface AssistanceRequest {
  id: number;
  user_id: number;
  business_plan_id: number | null;
  request_type: 'business_guidance' | 'plan_review' | 'training_inquiry' | 'other';
  subject: string;
  details: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  response_notes: string | null;
  resolved_at: string | null;
  requester?: { id: number; name: string; email: string; barangay?: string | null };
  assignee?: { id: number; name: string } | null;
  business_plan?: { id: number; title: string } | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingRegistration {
  id: number;
  training_program_id: number;
  user_id: number;
  status: 'registered' | 'attended' | 'absent' | 'cancelled';
  registered_at: string;
  attendance_marked_at: string | null;
  notes: string | null;
  participant?: {
    id: number;
    name: string;
    email: string;
    barangay?: string | null;
    phone?: string | null;
  };
  training_program?: {
    id: number;
    title: string;
    location: string;
    schedule_start: string;
    schedule_end: string;
    status: string;
  };
}

export interface TrainingProgram {
  id: number;
  title: string;
  description: string;
  trainer_name: string | null;
  location: string;
  schedule_start: string;
  schedule_end: string;
  capacity: number;
  registered_count: number;
  slots_remaining: number;
  status: 'draft' | 'published' | 'completed' | 'cancelled';
  creator?: { id: number; name: string } | null;
  my_registration?: TrainingRegistration | null;
  created_at: string;
}

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  action_url: string | null;
  read_at: string | null;
  created_at: string;
}

export interface AiReferenceDocument {
  id: number;
  title: string;
  category: string;
  content: string;
  source_reference: string | null;
  is_active: boolean;
  updated_at: string;
}

export interface SystemSettingItem {
  id: number;
  key: string;
  value: string | boolean | number | null;
  raw_value: string | null;
  value_type: 'string' | 'boolean' | 'integer' | 'json';
  group: string;
  description: string | null;
  is_public: boolean;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  subject_type: string | null;
  subject_id: number | null;
  description: string;
  ip_address: string | null;
  created_at: string;
  user?: { id: number; name: string; email: string; role: UserRole } | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
    per_page?: number;
    unread_count?: number;
  };
}
