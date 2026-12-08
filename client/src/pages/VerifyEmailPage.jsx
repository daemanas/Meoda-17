import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Button, Card, Input, Spinner } from '../components/ui';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { user } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ status: token ? 'loading' : 'idle', message: '' });
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState(user?.email || '');

  useEffect(() => {
    if (!token) return;
    let active = true;
    api
      .post('/auth/verify-email', { token })
      .then(({ data }) => {
        if (!active) return;
        setState({ status: 'success', message: data.message });
      })
      .catch((err) => {
        if (active) setState({ status: 'error', message: getErrorMessage(err, 'Verification failed.') });
      });
    return () => {
      active = false;
    };
  }, [token]);

  const resend = async () => {
    setResending(true);
    try {
      await api.post('/auth/resend-verification', { email });
      toast.success('If an unverified account exists for that email, a verification link has been sent.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send verification email.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-md p-8 text-center">
        {state.status === 'loading' && (
          <>
            <Spinner size={32} className="mx-auto" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Verifying your email…</h1>
          </>
        )}

        {state.status === 'success' && (
          <>
            <CheckCircle2 size={40} className="mx-auto text-emerald-500" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Email verified</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{state.message}</p>
            <Link to="/login" className="mt-6 inline-block">
              <Button>Sign in</Button>
            </Link>
          </>
        )}

        {state.status === 'error' && (
          <>
            <XCircle size={40} className="mx-auto text-rose-500" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Verification failed</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{state.message}</p>
            <form
              className="mt-6 space-y-3 text-left"
              onSubmit={(event) => {
                event.preventDefault();
                resend();
              }}
            >
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Button type="submit" className="w-full" loading={resending}>
                Resend verification email
              </Button>
            </form>
          </>
        )}

        {state.status === 'idle' && (
          <>
            <MailCheck size={40} className="mx-auto text-brand-500" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Check your inbox</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              We send a verification link when you register. Open it from this device to verify your account.
            </p>
            <form
              className="mt-6 space-y-3 text-left"
              onSubmit={(event) => {
                event.preventDefault();
                resend();
              }}
            >
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Button type="submit" className="w-full" loading={resending}>
                Resend verification email
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
