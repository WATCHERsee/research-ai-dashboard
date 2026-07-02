'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';

/* ─── Auth helpers ──────────────────────────────────────────────────── */
function getUser() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('ai_user') ?? 'null'); } catch { return null; }
}
function logout() {
  localStorage.removeItem('ai_user');
  window.location.reload();
}

/* ─── Section wrapper ───────────────────────────────────────────────── */
function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <div className="mb-5">
        <h2 className="text-base font-semibold theme-text-1">{title}</h2>
        <p className="text-[12px] theme-text-3 mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

/* ─── Subscription Plans ─────────────────────────────────────────────── */
const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 'Free',
    period: '',
    badge: null,
    color: 'border-stone-200',
    highlight: false,
    features: [
      { text: 'General AI chat (Research AI)', ok: true },
      { text: 'Web research on every message', ok: true },
      { text: 'Session history (last 20)', ok: true },
      { text: 'Expert Agent Workspace', ok: false },
      { text: 'Expert Knowledge Library', ok: false },
      { text: 'Priority responses', ok: false },
    ],
    cta: 'Current Plan',
    disabled: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$9.99',
    period: '/mo',
    badge: 'Popular',
    color: 'border-amber-400',
    highlight: true,
    features: [
      { text: 'Everything in Basic', ok: true },
      { text: 'Full Expert Knowledge Library', ok: true },
      { text: 'Unlimited session history', ok: true },
      { text: 'Expert Agent Workspace', ok: false },
      { text: 'Priority responses', ok: true },
      { text: 'Early access features', ok: false },
    ],
    cta: 'Upgrade to Premium',
    disabled: false,
  },
  {
    id: 'elite',
    name: 'Elite',
    price: '$24.99',
    period: '/mo',
    badge: 'Best Value',
    color: 'border-[#1a1a1a]',
    highlight: false,
    features: [
      { text: 'Everything in Premium', ok: true },
      { text: 'All 6 Expert Agent Sessions', ok: true },
      { text: 'Expert Knowledge Library', ok: true },
      { text: 'Unlimited messages', ok: true },
      { text: 'Priority responses', ok: true },
      { text: 'Early access features', ok: true },
    ],
    cta: 'Upgrade to Elite',
    disabled: false,
  },
];

function SubscriptionSection() {
  const [selected, setSelected] = useState('basic');
  return (
    <Section title="Subscription" subtitle="Choose the plan that fits your research needs">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PLANS.map(plan => (
          <div
            key={plan.id}
            className={`relative rounded-2xl border-2 p-5 flex flex-col transition-all ${plan.color} ${
              selected === plan.id ? 'shadow-lg' : ''
            } theme-bg-card`}>

            {plan.badge && (
              <span className={`absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full border ${
                plan.id === 'premium' ? 'bg-amber-400 text-amber-900 border-amber-400' : 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
              }`}>
                {plan.badge}
              </span>
            )}

            <div className="mb-4 mt-1">
              <p className="text-[10px] uppercase tracking-widest theme-text-3 mb-1">{plan.name}</p>
              <div className="flex items-baseline gap-0.5">
                <span className="text-2xl font-semibold theme-text-1">{plan.price}</span>
                {plan.period && <span className="text-[12px] theme-text-3">{plan.period}</span>}
              </div>
            </div>

            <ul className="space-y-2 flex-1 mb-5">
              {plan.features.map((f, i) => (
                <li key={i} className={`flex items-center gap-2 text-[12px] ${f.ok ? 'theme-text-2' : 'theme-text-3 line-through opacity-50'}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={f.ok ? '#16a34a' : '#a8a29e'} strokeWidth="2.5">
                    {f.ok
                      ? <polyline points="20 6 9 17 4 12"/>
                      : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
                  </svg>
                  {f.text}
                </li>
              ))}
            </ul>

            <button
              disabled={plan.disabled}
              onClick={() => !plan.disabled && setSelected(plan.id)}
              className={`w-full rounded-xl py-2.5 text-[12px] font-semibold transition-all ${
                plan.disabled
                  ? 'bg-stone-100 text-stone-400 cursor-default border border-stone-200'
                  : plan.id === 'elite'
                    ? 'bg-[#1a1a1a] text-white hover:bg-stone-800 active:scale-[0.98]'
                    : 'bg-amber-400 text-amber-900 hover:bg-amber-500 active:scale-[0.98]'
              }`}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ─── Account Section ────────────────────────────────────────────────── */
function AccountSection() {
  const [user, setUser] = useState<any>(null);
  useEffect(() => { setUser(getUser()); }, []);

  if (user) {
    return (
      <Section title="Account" subtitle="You are currently signed in">
        <div className="theme-card border rounded-2xl p-5 flex items-center gap-4 max-w-md">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-stone-500 to-stone-700 flex items-center justify-center text-white font-bold text-lg shrink-0">
            {(user.name ?? user.email ?? 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold theme-text-1 truncate">{user.name ?? 'User'}</p>
            <p className="text-[12px] theme-text-3 truncate">{user.email}</p>
            <p className="text-[10px] uppercase tracking-widest text-emerald-600 mt-0.5">Signed in</p>
          </div>
          <button
            onClick={logout}
            className="shrink-0 text-[12px] text-red-500 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-lg px-3 py-1.5 transition-colors">
            Sign out
          </button>
        </div>
      </Section>
    );
  }

  return (
    <Section title="Account" subtitle="Sign in to sync history across devices and unlock features">
      <div className="flex flex-col sm:flex-row gap-3 max-w-md">
        <Link
          href="/login"
          className="flex-1 flex items-center justify-center gap-2 bg-[#1a1a1a] hover:bg-stone-800 text-white text-[13px] font-medium rounded-xl py-3 transition-all active:scale-[0.98]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
            <polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>
          </svg>
          Sign In
        </Link>
        <Link
          href="/signup"
          className="flex-1 flex items-center justify-center gap-2 theme-card border rounded-xl py-3 text-[13px] font-medium theme-text-2 hover:theme-border transition-all">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
          Create Account
        </Link>
      </div>
      <p className="text-[11px] theme-text-3 mt-3">Also available: Sign in with GitHub or Google on the login page.</p>
    </Section>
  );
}

/* ─── Appearance Section ─────────────────────────────────────────────── */
function AppearanceSection() {
  const { theme, toggle, isDark } = useTheme();
  return (
    <Section title="Appearance" subtitle="Toggle between light and dark mode">
      <div className="flex items-center gap-4">
        {/* Light mode card */}
        <button
          onClick={() => isDark && toggle()}
          className={`flex-1 max-w-[160px] rounded-2xl border-2 p-4 transition-all ${
            !isDark ? 'border-[#1a1a1a] shadow-md' : 'border-stone-200 opacity-60 hover:opacity-80'
          } bg-[#f0ede8]`}>
          <div className="w-full h-14 rounded-lg bg-[#f0ede8] border border-stone-200 mb-3 overflow-hidden">
            <div className="w-full h-3 bg-[#f0ede8] border-b border-stone-200 flex items-center px-1.5 gap-1">
              <div className="w-4 h-1.5 rounded bg-stone-300" />
            </div>
            <div className="p-1.5 space-y-1">
              <div className="w-full h-1.5 rounded bg-stone-200" />
              <div className="w-3/4 h-1.5 rounded bg-stone-200" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isDark && <div className="w-3 h-3 rounded-full bg-[#1a1a1a] shrink-0" />}
            <p className="text-[11px] font-medium text-stone-700">Light</p>
          </div>
        </button>

        {/* Dark mode card */}
        <button
          onClick={() => !isDark && toggle()}
          className={`flex-1 max-w-[160px] rounded-2xl border-2 p-4 transition-all ${
            isDark ? 'border-stone-400 shadow-md' : 'border-stone-700 opacity-60 hover:opacity-80'
          } bg-[#111110]`}>
          <div className="w-full h-14 rounded-lg bg-[#111110] border border-stone-800 mb-3 overflow-hidden">
            <div className="w-full h-3 bg-[#111110] border-b border-stone-800 flex items-center px-1.5 gap-1">
              <div className="w-4 h-1.5 rounded bg-stone-700" />
            </div>
            <div className="p-1.5 space-y-1">
              <div className="w-full h-1.5 rounded bg-stone-800" />
              <div className="w-3/4 h-1.5 rounded bg-stone-800" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isDark && <div className="w-3 h-3 rounded-full bg-stone-300 shrink-0" />}
            <p className="text-[11px] font-medium text-stone-400">Dark</p>
          </div>
        </button>

        {/* Toggle switch */}
        <div className="flex flex-col items-center gap-2 ml-4">
          <button
            onClick={toggle}
            className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${isDark ? 'bg-stone-600' : 'bg-stone-200'}`}>
            <span className={`absolute top-1 w-5 h-5 rounded-full shadow transition-all duration-300 ${
              isDark ? 'left-8 bg-stone-200' : 'left-1 bg-[#1a1a1a]'
            }`} />
          </button>
          <p className="text-[10px] theme-text-3 uppercase tracking-widest">{isDark ? 'Dark' : 'Light'}</p>
        </div>
      </div>
    </Section>
  );
}

/* ─── Suggestion Section ─────────────────────────────────────────────── */
function SuggestionSection() {
  const [form, setForm] = useState({ name: '', email: '', suggestion: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.suggestion.trim()) return;
    setStatus('sending');

    const subject = encodeURIComponent(`Research AI Suggestion from ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email || 'Not provided'}\n\nSuggestion:\n${form.suggestion}`
    );
    const mailto = `mailto:rajaadnanahmed1@gmail.com?subject=${subject}&body=${body}`;

    setTimeout(() => {
      window.location.href = mailto;
      setStatus('sent');
      setForm({ name: '', email: '', suggestion: '' });
      setTimeout(() => setStatus('idle'), 4000);
    }, 600);
  }

  return (
    <Section title="Suggest an Improvement" subtitle="Help make Research AI smarter — your feedback goes directly to the team">
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] theme-text-3 uppercase tracking-widest mb-1.5">Your Name *</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
              placeholder="Alex Hunter"
              className="w-full theme-input border rounded-xl px-3 py-2.5 text-[13px] theme-text-1 placeholder:theme-text-3 focus:outline-none focus:border-stone-400 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] theme-text-3 uppercase tracking-widest mb-1.5">Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full theme-input border rounded-xl px-3 py-2.5 text-[13px] theme-text-1 placeholder:theme-text-3 focus:outline-none focus:border-stone-400 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] theme-text-3 uppercase tracking-widest mb-1.5">Suggestion *</label>
          <textarea
            value={form.suggestion}
            onChange={e => setForm(f => ({ ...f, suggestion: e.target.value }))}
            required
            rows={5}
            placeholder="Describe your idea, bug, or improvement in as much detail as you'd like..."
            className="w-full theme-input border rounded-xl px-3 py-3 text-[13px] theme-text-1 placeholder:theme-text-3 focus:outline-none focus:border-stone-400 transition-colors resize-none"
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={status === 'sending' || status === 'sent'}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-medium transition-all active:scale-[0.98] ${
              status === 'sent'
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                : status === 'sending'
                  ? 'bg-stone-100 text-stone-400 cursor-wait'
                  : 'bg-[#1a1a1a] text-white hover:bg-stone-800'
            }`}>
            {status === 'sent' ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Sent — thank you!
              </>
            ) : status === 'sending' ? (
              <>
                <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" strokeOpacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
                Opening mail...
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                Send Suggestion
              </>
            )}
          </button>
          <p className="text-[11px] theme-text-3">Opens your email client · sends to the team</p>
        </div>
      </form>
    </Section>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────── */
const TABS = ['Subscription', 'Account', 'Appearance', 'Feedback'] as const;
type Tab = typeof TABS[number];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('Subscription');

  return (
    <div className="flex h-screen theme-bg overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between px-8 py-4 border-b border-[var(--border)] theme-header backdrop-blur">
          <div />
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold theme-text-1 tracking-tight">Settings</span>
          </div>
          <div className="w-24" />
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-10 py-8">

            <div className="pt-2 mb-8">
              <p className="text-[10px] tracking-widest uppercase theme-text-3 font-medium mb-3">Configuration</p>
              <h1 className="text-xl font-semibold theme-text-1 mb-5 tracking-tight leading-snug">Settings</h1>

              {/* Tab pills */}
              <div className="flex gap-1.5 flex-wrap">
                {TABS.map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`text-[12px] font-medium px-4 py-2 rounded-xl border transition-all ${
                      tab === t
                        ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                        : 'theme-card border theme-text-2 hover:theme-border'
                    }`}>
                    {t === 'Subscription' && (
                      <span className="flex items-center gap-1.5">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                        {t}
                      </span>
                    )}
                    {t === 'Account' && (
                      <span className="flex items-center gap-1.5">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        {t}
                      </span>
                    )}
                    {t === 'Appearance' && (
                      <span className="flex items-center gap-1.5">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
                        {t}
                      </span>
                    )}
                    {t === 'Feedback' && (
                      <span className="flex items-center gap-1.5">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        {t}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[var(--border)] mb-8" />

            {/* Content */}
            {tab === 'Subscription' && <SubscriptionSection />}
            {tab === 'Account'      && <AccountSection />}
            {tab === 'Appearance'   && <AppearanceSection />}
            {tab === 'Feedback'     && <SuggestionSection />}

            <div className="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
