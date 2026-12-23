import { motion } from 'framer-motion';
import { Globe, Loader2, Lock, Mail, Shield, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    timezone: 'Asia/Kolkata',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const register = useAuthStore((s) => s.register);
  const addToast = useUiStore((s) => s.addToast);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register(form);
      addToast({ type: 'success', title: 'Account Created!', message: 'Your Level 1 Novice journey begins now.' });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
      if (err.validationErrors) setFieldErrors(err.validationErrors);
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
          <h1 className="font-display text-2xl font-bold">Begin Your Bounty Quest</h1>
          <p className="mt-1 text-sm text-txt-secondary">Turn daily discipline into real RPG progression</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-status-danger/40 bg-status-danger/10 px-4 py-3 text-sm text-status-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Username</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <input
                type="text"
                required
                minLength={3}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="shadow_hunter"
                className="input-glass pl-10"
              />
            </div>
            {fieldErrors.username && <p className="mt-1 text-xs text-status-danger">{fieldErrors.username}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-glass pl-10"
              />
            </div>
            {fieldErrors.email && <p className="mt-1 text-xs text-status-danger">{fieldErrors.email}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 8 characters"
                className="input-glass pl-10"
              />
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-status-danger">{fieldErrors.password}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Timezone (05:30 AM Reset)</label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-txt-secondary" />
              <select
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                className="input-glass pl-10"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Adventurer Profile'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-txt-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-cyan hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}