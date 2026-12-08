import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSite } from '../contexts/SiteContext';
import { useToast } from '../contexts/ToastContext';
import { getErrorMessage } from '../lib/api';
import { Button, Checkbox, Input } from '../components/ui';
import AuthShell from '../components/layout/AuthShell';

const initialForm = { username: '', email: '', password: '', confirm: '' };

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { settings } = useSite();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const registrationEnabled = settings.registration?.enabled !== false;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!agreed) {
      setError('Please accept the terms and privacy policy to continue.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const result = await register({ username: form.username, email: form.email, password: form.password });
      if (result.verificationRequired) {
        toast.success('Account created. Check your email to verify it before signing in.');
        navigate('/verify-email', { replace: true });
        return;
      }
      toast.success('Account created — welcome to MEODA-17!');
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create your account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free forever. No payment details, no deposits — just games."
      footer={
        <p className="text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            Log in
          </Link>
        </p>
      }
    >
      {!registrationEnabled ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-6 text-center text-sm text-amber-700 dark:text-amber-300">
          Registrations are temporarily closed. Please check back soon.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}
          <Input
            label="Username"
            icon={User}
            required
            minLength={3}
            maxLength={24}
            pattern="[A-Za-z0-9_.-]+"
            autoComplete="username"
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            placeholder="player_one"
            hint="3-24 characters. Letters, numbers, dot, dash, underscore."
          />
          <Input
            label="Email address"
            type="email"
            icon={Mail}
            required
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="you@example.com"
          />
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              required
              minLength={8}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-600 dark:hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <Input
            label="Confirm password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            required
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) => setForm({ ...form, confirm: event.target.value })}
            placeholder="Re-enter your password"
          />
          <Checkbox
            checked={agreed}
            onChange={setAgreed}
            label={
              <span>
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
                  Terms
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
                  Privacy Policy
                </Link>
                .
              </span>
            }
          />
          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Create free account
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
