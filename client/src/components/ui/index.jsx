import { forwardRef, useEffect, useId } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import { initials } from '../../lib/format';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-brand-600 via-brand-500 to-neon-blue text-white hover:brightness-110 focus-visible:ring-brand-500/40 shadow-glow border border-white/10',
  cyan:
    'bg-gradient-to-r from-cyan-500 to-neon-blue text-ink-950 font-bold hover:brightness-110 focus-visible:ring-neon-cyan/40 shadow-glow-cyan',
  secondary:
    'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-ink-950 dark:hover:bg-slate-100 focus-visible:ring-slate-400/40',
  outline:
    'border border-slate-300 bg-transparent text-slate-700 hover:border-brand-500 hover:text-brand-600 dark:border-white/15 dark:bg-white/[0.02] dark:text-slate-200 dark:hover:border-neon-cyan/60 dark:hover:bg-neon-cyan/5 dark:hover:text-white focus-visible:ring-brand-500/30',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white focus-visible:ring-slate-400/30',
  danger:
    'bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-500/40 shadow-lg shadow-rose-600/25',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:ring-emerald-500/40 shadow-lg shadow-emerald-600/25',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-sm sm:text-base gap-2.5',
  icon: 'h-10 w-10 p-0',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        'group/btn relative inline-flex select-none items-center justify-center overflow-hidden rounded-lg font-display font-bold tracking-wide transition-all duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-55',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export const Input = forwardRef(function Input(
  { label, error, hint, className, id, icon: Icon, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx('input', Icon && 'pl-10', error && 'border-rose-500 focus:border-rose-500', className)}
          {...props}
        />
      </div>
      {error ? <p className="error-text mt-1.5">{error}</p> : hint ? <p className="helper mt-1.5">{hint}</p> : null}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className, id, rows = 4, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={clsx('input resize-y', error && 'border-rose-500', className)}
        {...props}
      />
      {error ? <p className="error-text mt-1.5">{error}</p> : hint ? <p className="helper mt-1.5">{hint}</p> : null}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, hint, className, id, children, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <select ref={ref} id={inputId} className={clsx('input appearance-none', className)} {...props}>
        {children}
      </select>
      {error ? <p className="error-text mt-1.5">{error}</p> : hint ? <p className="helper mt-1.5">{hint}</p> : null}
    </div>
  );
});

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={clsx('flex items-start gap-3', disabled ? 'opacity-60' : 'cursor-pointer')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={clsx(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors',
          checked
            ? 'border-brand-400/50 bg-gradient-to-r from-brand-500 to-neon-blue'
            : 'border-slate-300 bg-slate-200 dark:border-white/10 dark:bg-ink-700'
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
          style={{ width: 18, height: 18 }}
        />
      </button>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{label}</span>}
          {description && <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function Checkbox({ checked, onChange, label, className, ...props }) {
  return (
    <label className={clsx('flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500/40 dark:border-white/20 dark:bg-ink-950"
        {...props}
      />
      {label && <span className="text-slate-600 dark:text-slate-300">{label}</span>}
    </label>
  );
}

export function Card({ as: Tag = 'div', gaming = true, className, children, ...props }) {
  return (
    <Tag className={clsx(gaming ? 'card-gaming' : 'card', className)} {...props}>
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: 'border border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300',
  brand: 'border border-brand-500/30 bg-brand-500/15 text-brand-700 dark:text-brand-300',
  cyan: 'border border-neon-cyan/30 bg-neon-cyan/10 text-cyan-700 dark:text-neon-cyan',
  success: 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  warning: 'border border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  danger: 'border border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300',
  info: 'border border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300',
};

export function Badge({ tone = 'neutral', className, children }) {
  return <span className={clsx('badge', BADGE_TONES[tone] || BADGE_TONES.neutral, className)}>{children}</span>;
}

export function Spinner({ size = 24, className }) {
  return <Loader2 size={size} className={clsx('animate-spin text-neon-cyan', className)} />;
}

export function LoadingScreen({ label = 'Initializing arena…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-brand-500/30 bg-brand-500/10">
        <Spinner size={24} />
      </div>
      <p className="font-hud text-xs uppercase tracking-[0.2em]">{label}</p>
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={clsx('skeleton', className)} />;
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', closeOnBackdrop = true }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-4 sm:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-ink-950/80 backdrop-blur-md"
            onClick={closeOnBackdrop ? onClose : undefined}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={clsx(
              'relative w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/15 dark:bg-ink-900 sm:p-6',
              sizes[size]
            )}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/60 to-transparent" />
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                {title && <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{title}</h2>}
                {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>
            <div>{children}</div>
            {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600 dark:text-slate-300">{description}</p>
    </Modal>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-white/10 dark:bg-ink-900/40">
      <div className="mb-4 rounded-xl border border-brand-500/20 bg-brand-500/10 p-4 text-brand-500 dark:text-neon-cyan">
        <Icon size={28} />
      </div>
      <h3 className="font-display text-lg font-bold text-slate-800 dark:text-white">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ meta, onChange, className }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages, total } = meta;
  const pages = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <div className={clsx('flex flex-wrap items-center justify-between gap-3', className)}>
      <p className="font-hud text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Page {page} / {totalPages} · {total} item{total === 1 ? '' : 's'}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={!meta.hasPrevPage}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        {pages.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={clsx(
              'h-9 min-w-9 rounded-lg px-3 font-hud text-xs font-bold transition',
              value === page
                ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow-glow'
                : 'border border-slate-200 text-slate-600 hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50'
            )}
          >
            {value}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={!meta.hasNextPage}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function Avatar({ user, size = 40, className, ring = false, online = false }) {
  const name = user?.username || 'Player';
  const url = user?.avatar?.url;
  const style = { width: size, height: size, fontSize: Math.max(12, size * 0.36) };
  return (
    <span className={clsx('relative inline-flex shrink-0', className)}>
      {url ? (
        <img
          src={url}
          alt={name}
          style={style}
          className={clsx(
            'rounded-xl object-cover',
            ring && 'ring-2 ring-neon-cyan/60 ring-offset-2 ring-offset-ink-950'
          )}
        />
      ) : (
        <span
          style={style}
          className={clsx(
            'inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-neon-blue font-display font-bold text-white',
            ring && 'ring-2 ring-neon-cyan/60 ring-offset-2 ring-offset-ink-950'
          )}
        >
          {initials(name) || 'P'}
        </span>
      )}
      {online && (
        <span
          title="Online"
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400 dark:border-ink-950"
        />
      )}
    </span>
  );
}

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-brand-500 dark:text-neon-cyan">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-1.5 flex items-center gap-2">
            <span className="h-px w-6 bg-gradient-to-r from-brand-500 to-neon-cyan" />
            <span className="font-hud text-[10px] font-bold uppercase tracking-[0.22em] text-brand-600 dark:text-neon-cyan">
              {eyebrow}
            </span>
          </div>
        )}
        <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'brand' }) {
  const tones = {
    brand: 'border-brand-500/25 bg-brand-500/10 text-brand-500 dark:text-brand-400',
    cyan: 'border-neon-cyan/25 bg-neon-cyan/10 text-cyan-600 dark:text-neon-cyan',
    pink: 'border-pink-500/25 bg-pink-500/10 text-pink-500',
    green: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-500',
    amber: 'border-amber-500/25 bg-amber-500/10 text-amber-500',
  };
  return (
    <Card className="p-5 transition hover:border-brand-500/30 dark:hover:border-white/15">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 font-hud text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <span className={clsx('rounded-xl border p-2.5', tones[tone] || tones.brand)}>
            <Icon size={20} />
          </span>
        )}
      </div>
    </Card>
  );
}
