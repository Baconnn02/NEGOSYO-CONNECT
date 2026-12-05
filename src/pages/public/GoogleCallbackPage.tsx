import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Briefcase } from 'lucide-react';
import { getErrorMessage } from '../../api/client';
import { getHomePathForRole, useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { btnPrimary, btnSecondary } from '../../components/ui';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled. You can try again or sign in with your email and password.',
  invalid_state: 'Your Google sign-in session expired or failed security verification. Please try again.',
  email_unverified: 'Your Google account email must be verified before signing in to NegosyoConnect AI.',
  account_disabled: 'Your account is currently deactivated or unavailable. Please contact an administrator.',
  account_conflict: 'This email is already associated with a different Google account. Please sign in with your email and password or contact support.',
  not_configured: 'Google Sign-In is not configured on the server yet. Please use email and password.',
  oauth_failed: 'Unable to complete Google sign-in at this time. Please try again shortly.',
};

export function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithGoogleCode, settings } = useAuth();
  const { showToast } = useToast();

  const code = params.get('code');
  const oauthError = params.get('error');

  const [error, setError] = useState<string>(() => {
    if (oauthError) {
      return OAUTH_ERROR_MESSAGES[oauthError] || OAUTH_ERROR_MESSAGES.oauth_failed;
    }
    if (!code) {
      return 'Missing Google authorization code. Please try signing in again.';
    }
    return '';
  });

  const exchangedRef = useRef(false);

  useEffect(() => {
    if (!code || oauthError || exchangedRef.current) {
      return;
    }
    exchangedRef.current = true;

    loginWithGoogleCode(code)
      .then((user) => {
        showToast(`Welcome, ${user.name}!`, 'success');
        navigate(getHomePathForRole(user.role), { replace: true });
      })
      .catch((err) => {
        setError(getErrorMessage(err, OAUTH_ERROR_MESSAGES.oauth_failed));
      });
  }, [code, oauthError, loginWithGoogleCode, navigate, showToast]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white mb-4">
          <Briefcase className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">NegosyoConnect AI</h1>
        <p className="text-xs text-slate-500 mb-5">{settings.municipality_name}</p>

        {error ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-left text-sm text-rose-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Link to="/login" className={btnPrimary}>
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Link>
              <Link to="/register" className={btnSecondary}>
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <div className="h-8 w-8 mx-auto rounded-full border-2 border-brand-700 border-t-transparent animate-spin" />
            <p className="mt-3 text-sm text-slate-600">Completing your Google sign-in...</p>
          </div>
        )}
      </div>
    </div>
  );
}
