import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import { Button, Input } from '../components/ui';
import AuthShell from '../components/layout/AuthShell';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password: form.password });
      toast.success('Password updated. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset your password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Your reset link is valid for 30 minutes."
      footer={
        <p className="text-slate-500 dark:text-slate-400">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            Back to login
          </Link>
        </p>
      }
    >
      {!token ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-4 text-sm text-rose-600 dark:text-rose-300">
          This reset link is missing its token. Request a new link from the{' '}
          <Link to="/forgot-password" className="font-semibold underline">
            forgot password
          </Link>{' '}
          page.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}
          <div className="relative">
            <Input
              label="New password"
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
            label="Confirm new password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            required
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) => setForm({ ...form, confirm: event.target.value })}
            placeholder="Re-enter your password"
          />
          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Update password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
