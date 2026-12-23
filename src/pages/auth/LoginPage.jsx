import { motion } from 'framer-motion';
import { Loader2, Lock, Mail, Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const login = useAuthStore((s) => s.login);
  const addToast = useUiStore((s) => s.addToast);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(form);
      addToast({ type: 'success', title: `Welcome back, ${data.username}!`, message: `Level ${data.currentLevel} ${data.rankName}` });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8"
      >
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-purple to-brand-cyan shadow-glowPurple">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold">Sign in to Bounty Quest</h1>
          <p className="mt-1 text-sm text-txt-secondary">Resume your daily quests and protect your streak</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-status-danger/40 bg-status-danger/10 px-4 py-3 text-sm text-status-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="hero@bountyquest.dev"
                className="input-glass pl-10"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-txt-secondary">Password</label>
              <Link to="/forgot-password" className="text-xs text-brand-cyan hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="input-glass pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enter Guild'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-txt-secondary">
          New adventurer?{' '}
          <Link to="/register" className="font-semibold text-brand-purple hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}