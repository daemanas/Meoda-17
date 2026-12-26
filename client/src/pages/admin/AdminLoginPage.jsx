import { useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { getErrorMessage } from '../../lib/api';
import { Button, Input } from '../../components/ui';

export default function AdminLoginPage() {
  const { admin, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-4 py-12">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-80 w-80 rounded-full bg-brand-600/25 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-neon-cyan/15 blur-[120px]" />
        <div className="absolute inset-0 bg-grid-faint bg-[size:48px_48px] opacity-60" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="chamfer-sm inline-flex h-14 w-14 items-center justify-center bg-gradient-to-br from-brand-500 to-neon-cyan text-ink-950 shadow-glow">
            <ShieldCheck size={26} />
          </span>
          <p className="mt-4 font-hud text-[10px] font-bold uppercase tracking-[0.24em] text-neon-cyan">
            Mission Control
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase text-white">MEODA-17 Admin</h1>
          <p className="mt-1 text-sm text-slate-400">Authenticate to manage platform operations</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/90 p-6 shadow-2xl backdrop-blur sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/60 to-transparent" />
          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}
            <Input
              label="Admin email"
              type="email"
              icon={Mail}
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="admin@meoda17.local"
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-[38px] text-slate-400 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <Button type="submit" variant="cyan" className="w-full" size="lg" loading={loading}>
              Access Control Panel
            </Button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
          <span>All admin actions are audited.</span>
          <Link to="/" className="text-slate-400 hover:text-neon-cyan">
            ← Return to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
