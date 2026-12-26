import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, Input, PageHeader, Textarea } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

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
    <PageTransition className="container-page py-12">
      <PageHeader
        eyebrow="Player Support"
        title="Get In Touch"
        description="Questions, feedback, or a gameplay bug to report? Send a direct transmission to the MEODA-17 team."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.45fr]">
        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              Direct Channels
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {contact.email && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg border border-brand-500/25 bg-brand-500/10 p-2 text-brand-500 dark:text-neon-cyan">
                    <Mail size={15} />
                  </span>
                  <a href={`mailto:${contact.email}`} className="hover:underline">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg border border-brand-500/25 bg-brand-500/10 p-2 text-brand-500 dark:text-neon-cyan">
                    <Phone size={15} />
                  </span>
                  {contact.phone}
                </li>
              )}
              {contact.address && (
                <li className="flex items-center gap-3">
                  <span className="rounded-lg border border-brand-500/25 bg-brand-500/10 p-2 text-brand-500 dark:text-neon-cyan">
                    <MapPin size={15} />
                  </span>
                  {contact.address}
                </li>
              )}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              Before You Write
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Account settings and privacy preferences can be adjusted directly in your Settings page. For gameplay bugs,
              include the game title and steps to reproduce.
            </p>
          </Card>
        </div>

        <Card className="p-6 sm:p-8">
          {sent ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 size={44} className="text-emerald-400" />
              <h2 className="mt-4 font-display text-2xl font-bold uppercase text-slate-900 dark:text-white">
                Transmission Received
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Thanks for reaching out! Our team reviews every message and will follow up if a response is needed.
              </p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                Send A Message
              </h2>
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
                <Send size={16} /> Send Message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
