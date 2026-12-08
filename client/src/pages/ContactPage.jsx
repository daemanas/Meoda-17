import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, Input, Textarea } from '../components/ui';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function ContactPage() {
  const { settings } = useSite();
  const { user } = useAuth();
  const [form, setForm] = useState({
    ...initialForm,
    name: user?.username || '',
    email: user?.email || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/contact', form);
      setSent(true);
      setForm({ ...initialForm, name: user?.username || '', email: user?.email || '' });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send your message.'));
    } finally {
      setLoading(false);
    }
  };

  const contact = settings.contact || {};

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Get in touch</h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Questions, feedback or a bug to report? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Contact details</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {contact.email && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg bg-brand-500/10 p-2 text-brand-500">
                    <Mail size={15} />
                  </span>
                  <a href={`mailto:${contact.email}`} className="hover:underline">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg bg-brand-500/10 p-2 text-brand-500">
                    <Phone size={15} />
                  </span>
                  {contact.phone}
                </li>
              )}
              {contact.address && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg bg-brand-500/10 p-2 text-brand-500">
                    <MapPin size={15} />
                  </span>
                  {contact.address}
                </li>
              )}
            </ul>
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Before you write</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Account issues can usually be resolved from your profile settings. For gameplay bugs, include the game
              name and what you were doing when it happened.
            </p>
          </Card>
        </div>

        <Card className="p-6">
          {sent ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 size={42} className="text-emerald-500" />
              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Message received</h2>
              <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Thanks for reaching out! Our team reviews every message and will reply if a response is needed.
              </p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="font-semibold text-slate-900 dark:text-white">Send a message</h2>
              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                  {error}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your name"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
                <Input
                  label="Email address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </div>
              <Input
                label="Subject"
                required
                minLength={2}
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
              />
              <Textarea
                label="Message"
                required
                minLength={5}
                rows={6}
                maxLength={2000}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                hint={`${form.message.length}/2000`}
              />
              <Button type="submit" size="lg" loading={loading}>
                <Send size={16} /> Send message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
