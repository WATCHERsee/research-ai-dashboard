'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password) { setError('Please fill in all required fields.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    setTimeout(() => {
      const user = { email: form.email, name: form.name, plan: 'basic' };
      localStorage.setItem('ai_user', JSON.stringify(user));
      router.push('/');
    }, 900);
  }

  function handleOAuth(provider: string) {
    alert(`${provider} OAuth requires server-side configuration. Use email signup for now.`);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0ede8]" style={{ background: 'var(--bg, #f0ede8)' }}>
      <div className="w-full max-w-md px-4 py-8">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-4 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
              </svg>
            </div>
            <span className="text-lg font-semibold text-stone-900">Research AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-stone-900 mb-1">Create your account</h1>
          <p className="text-[13px] text-stone-500">Start researching smarter today</p>
        </div>

        {/* Card */}
        <div className="bg-white/70 border border-stone-200 rounded-2xl p-6 shadow-sm">

          {/* OAuth */}
          <div className="space-y-2.5 mb-5">
            <button
              onClick={() => handleOAuth('GitHub')}
              className="w-full flex items-center justify-center gap-3 bg-[#1a1a1a] hover:bg-stone-800 text-white rounded-xl py-3 text-[13px] font-medium transition-all active:scale-[0.98]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              Sign up with GitHub
            </button>
            <button
              onClick={() => handleOAuth('Google')}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 hover:border-stone-300 rounded-xl py-3 text-[13px] font-medium transition-all active:scale-[0.98]">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-stone-200" />
            <span className="text-[11px] text-stone-400 uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-stone-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] text-stone-500 uppercase tracking-wider mb-1.5">Full Name *</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Alex Hunter"
                className="w-full bg-stone-50 border border-stone-200 focus:border-stone-400 rounded-xl px-3.5 py-2.5 text-[13px] text-stone-800 placeholder-stone-400 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] text-stone-500 uppercase tracking-wider mb-1.5">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full bg-stone-50 border border-stone-200 focus:border-stone-400 rounded-xl px-3.5 py-2.5 text-[13px] text-stone-800 placeholder-stone-400 focus:outline-none transition-colors"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-stone-500 uppercase tracking-wider mb-1.5">Password *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full bg-stone-50 border border-stone-200 focus:border-stone-400 rounded-xl px-3.5 py-2.5 text-[13px] text-stone-800 placeholder-stone-400 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] text-stone-500 uppercase tracking-wider mb-1.5">Confirm *</label>
                <input
                  type="password"
                  value={form.confirm}
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full bg-stone-50 border border-stone-200 focus:border-stone-400 rounded-xl px-3.5 py-2.5 text-[13px] text-stone-800 placeholder-stone-400 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {error && (
              <p className="text-[12px] text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a1a1a] hover:bg-stone-800 text-white rounded-xl py-3 text-[13px] font-semibold transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" strokeOpacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
                  Creating account...
                </>
              ) : 'Create Account'}
            </button>

            <p className="text-center text-[11px] text-stone-400">
              By signing up you agree to our{' '}
              <span className="underline underline-offset-2 cursor-pointer hover:text-stone-600">Terms of Service</span>
            </p>
          </form>
        </div>

        <p className="text-center text-[12px] text-stone-400 mt-5">
          Already have an account?{' '}
          <Link href="/login" className="text-stone-700 font-medium underline underline-offset-2 hover:text-stone-900">
            Sign in
          </Link>
        </p>
        <p className="text-center mt-3">
          <Link href="/" className="text-[11px] text-stone-400 hover:text-stone-600 transition-colors">← Back to Research AI</Link>
        </p>
      </div>
    </div>
  );
}
