import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Mail, Sparkles, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch } from '@/store';
import { setCredentials } from '@/store/authSlice';
import { authService } from '@/services/shopService';
import { SafeImage } from '@/components/ui/SafeImage';

export const AuthPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [mode, setMode] = useState<
    'login' | 'admin' | 'register' | 'forgot'
  >('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (mode === 'forgot') {
      toast.error('Password reset is not configured. Contact store support for help.');
      return;
    }

    if (mode === 'register' && password.length < 12) {
      toast.error('Password must be at least 12 characters');
      return;
    }

    if (mode === 'register' && new TextEncoder().encode(password).length > 72) {
      toast.error('Password must not exceed 72 UTF-8 bytes');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login' || mode === 'admin') {
        const res = await authService.login(email, password);
        if (!res) {
          toast.error('Unable to sign in. Check your credentials and connection.');
          return;
        }
        if (mode === 'admin' && res.user.role !== 'admin') {
          toast.error('Administrator access is required.');
          return;
        }
        dispatch(setCredentials(res));
        toast.success(mode === 'admin' ? 'Administrator signed in' : 'Welcome back');
        navigate(mode === 'admin' ? '/admin' : '/account');
      } else {
        if (!name.trim()) {
          toast.error('Please enter your full name');
          return;
        }
        const res = await authService.register(name, email, password);
        if (!res) {
          toast.error('Unable to create your account. Check your details and try again.');
          return;
        }
        dispatch(setCredentials(res));
        toast.success('Account created! Welcome to Arpitha.');
        navigate('/account');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-16">
      <div className="ss-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Editorial Left Panel */}
        <div className="lg:col-span-6 relative min-h-[260px] bg-neutral-950 text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
          <SafeImage
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=85"
            alt="Arpitha collection"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-amber-300 font-semibold">
              <Sparkles size={13} /> Private Client Access
            </span>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              Curated Wardrobe, Tracked Orders & Concierge Care.
            </h2>
            <p className="text-sm text-white/80 max-w-md">
              Sign in to manage saved shipping destinations, wishlist collections, and real-time order tracking.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <motion.div
          key={mode}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-6"
        >
          <div>
            <h1 className="font-display text-3xl font-semibold">
              {mode === 'login'
                ? 'Welcome Back'
                : mode === 'admin'
                ? 'Administrator Sign In'
                : mode === 'register'
                ? 'Create Client Account'
                : 'Reset Password'}
            </h1>
            <p className="text-xs text-[var(--ss-text-muted)] mt-1">
              {mode === 'login'
                ? 'Enter your credentials to access your Arpitha account'
                : mode === 'admin'
                ? 'Use your provisioned administrator account to manage store records'
                : mode === 'register'
                ? 'Create an account for collections, saved items, and order updates'
                : 'Enter your email and we will send recovery instructions'}
            </p>
            {mode === 'register' && (
              <p className="text-xs text-[var(--ss-text-muted)] mt-2">
                Use at least 12 characters; passwords are limited to 72 UTF-8 bytes.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs font-semibold block mb-1.5">Full Name</label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ss-text-muted)]"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Arpitha Medharametla"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm focus:outline-none focus:border-[var(--ss-accent)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ss-text-muted)]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm focus:outline-none focus:border-[var(--ss-accent)]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-[var(--ss-accent)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ss-text-muted)]"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={mode === 'register' ? 12 : undefined}
                    maxLength={72}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm focus:outline-none focus:border-[var(--ss-accent)]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full ss-btn-primary py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'admin'
                ? 'Admin Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="text-center text-xs text-[var(--ss-text-muted)]">
            {mode === 'login' ? (
              <>
                New to Arpitha?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[var(--ss-accent)] font-semibold hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : mode === 'admin' ? (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-[var(--ss-accent)] font-semibold hover:underline"
              >
                Customer sign in
              </button>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[var(--ss-accent)] font-semibold hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="text-xs text-[var(--ss-accent)] font-semibold hover:underline"
            >
              Administrator sign in
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
};
