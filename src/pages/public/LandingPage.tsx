import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { publicApi } from '../../api/endpoints';
import { getHomePathForRole, useAuth } from '../../contexts/AuthContext';
import type { BusinessCategory } from '../../types';
import { AdvisoryBanner, btnPrimary, btnSecondary } from '../../components/ui';

export function LandingPage() {
  const { user, settings } = useAuth();
  const [categories, setCategories] = useState<BusinessCategory[]>([]);

  useEffect(() => {
    publicApi
      .getConfig()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: Sparkles,
      title: 'Structured AI Idea Evaluation',
      desc: 'Review strengths, weaknesses, opportunities, risks, missing information, and practical next steps before committing capital.',
    },
    {
      icon: FileText,
      title: 'Editable Business Plan Drafts',
      desc: 'Generate organized initial plans with startup cost estimates, projections, version history, and downloadable PDF export.',
    },
    {
      icon: ClipboardCheck,
      title: 'Optional Advisory Guidance',
      desc: 'When enabled, submit plans for optional feedback and recommendations from authorized municipal personnel.',
    },
    {
      icon: GraduationCap,
      title: 'Local Training Announcements',
      desc: 'Stay informed about entrepreneurship seminars, register online, and track your workshop participation history.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">NegosyoConnect AI</span>
              <span className="block text-[11px] text-slate-500">{settings.municipality_name}</span>
            </div>
          </Link>
          <div className="flex items-center gap-2.5">
            {user ? (
              <Link to={getHomePathForRole(user.role)} className={btnPrimary}>
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className={btnSecondary}>
                  Sign In
                </Link>
                <Link to="/register" className={btnPrimary}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-medium text-brand-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Entrepreneurship Support Platform &bull; {settings.municipality_name}
              </span>
              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Evaluate Your Business Idea and Build an Editable Initial Business Plan
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                NegosyoConnect AI helps aspiring entrepreneurs and small business owners in{' '}
                {settings.municipality_name} organize business concepts, receive structured AI-assisted
                advisory feedback, draft editable business plans, and export clean PDFs.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={user ? getHomePathForRole(user.role) : '/register'} className={btnPrimary}>
                  {user ? 'Go to Workspace' : 'Create Free Entrepreneur Account'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className={btnSecondary}>
                  Sign In to Existing Account
                </Link>
              </div>
              <div className="mt-6">
                <AdvisoryBanner
                  title="Transparency & Advisory Notice"
                  message={settings.support_notice}
                  variant="info"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">How NegosyoConnect AI Works</h2>
                {[
                  '1. Complete your entrepreneur profile and describe your business idea.',
                  '2. Request an AI-assisted evaluation highlighting strengths, risks, and missing local details.',
                  '3. Generate an editable business plan draft, customize costs & assumptions, and save revisions.',
                  '4. Export to PDF or optionally request advisory review and join local training sessions.',
                ].map((step) => (
                  <div key={step} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-brand-700 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900">Built for Practical Small Business Planning</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every AI output is clearly labeled as advisory and fully editable so you stay in control of
              your pricing, supplier quotes, and operational decisions.
            </p>
          </div>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {categories.length > 0 && (
          <section className="border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
              <h2 className="text-xl font-bold text-slate-900">Supported Business Sectors</h2>
              <p className="mt-1 text-sm text-slate-600">
                Configurable categories currently active in the platform:
              </p>
              <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">{cat.name}</h3>
                    {cat.description && (
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-xs space-y-2">
          <p className="font-semibold text-white">
            NegosyoConnect AI &mdash; {settings.municipality_name}
          </p>
          <p className="text-slate-400 leading-relaxed">{settings.advisory_disclaimer}</p>
          <p className="text-slate-400 leading-relaxed">{settings.municipal_disclaimer}</p>
        </div>
      </footer>
    </div>
  );
}
