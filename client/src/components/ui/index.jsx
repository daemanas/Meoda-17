import { forwardRef, useEffect, useId } from 'react';
import clsx from 'clsx';
import { Loader2, X, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import { initials } from '../../lib/format';

const VARIANTS = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-400 focus-visible:ring-brand-500/40 shadow-lg shadow-brand-500/20',
  secondary:
    'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-ink-950 dark:hover:bg-slate-200 focus-visible:ring-slate-400/40',
  outline:
    'border border-slate-300 bg-transparent text-slate-700 hover:border-brand-400 hover:text-brand-600 dark:border-white/15 dark:text-slate-200 dark:hover:border-brand-400 dark:hover:text-white focus-visible:ring-brand-500/30',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 focus-visible:ring-slate-400/30',
  danger:
    'bg-rose-500 text-white hover:bg-rose-400 focus-visible:ring-rose-500/40 shadow-lg shadow-rose-500/20',
  success:
    'bg-emerald-500 text-white hover:bg-emerald-400 focus-visible:ring-emerald-500/40 shadow-lg shadow-emerald-500/20',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-base gap-2.5',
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
        'inline-flex select-none items-center justify-center rounded-xl font-semibold transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60',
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
          <Icon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx('input', Icon && 'pl-10', error && 'border-rose-400 focus:border-rose-500', className)}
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
        className={clsx('input resize-y', error && 'border-rose-400', className)}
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
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-brand-500' : 'bg-slate-300 dark:bg-ink-600'
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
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
        className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500/40 dark:border-white/20 dark:bg-ink-850"
        {...props}
      />
      {label && <span className="text-slate-600 dark:text-slate-300">{label}</span>}
    </label>
  );
}

export function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={clsx('card', className)} {...props}>
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
  brand: 'bg-brand-500/10 text-brand-600 dark:text-brand-300',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
  info: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
};

export function Badge({ tone = 'neutral', className, children }) {
  return <span className={clsx('badge', BADGE_TONES[tone] || BADGE_TONES.neutral, className)}>{children}</span>;
}

export function Spinner({ size = 24, className }) {
  return <Loader2 size={size} className={clsx('animate-spin text-brand-500', className)} />;
}

export function LoadingScreen({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <Spinner size={28} />
      <p className="text-sm">{label}</p>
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

  if (!open) return null;

  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={clsx(
          'relative w-full animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-ink-900 sm:p-6',
          sizes[size]
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>}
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
      </div>
    </div>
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-white/10">
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400 dark:bg-white/5">
        <Icon size={28} />
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-white">{title}</h3>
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
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Page {page} of {totalPages} · {total} result{total === 1 ? '' : 's'}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={!meta.hasPrevPage}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-40 dark:border-white/10 dark:text-slate-300"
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
              'h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition',
              value === page
                ? 'bg-brand-500 text-white'
                : 'border border-slate-200 text-slate-600 hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-slate-300'
            )}
          >
            {value}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={!meta.hasNextPage}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-40 dark:border-white/10 dark:text-slate-300"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function Avatar({ user, size = 40, className, ring = false }) {
  const name = user?.username || 'Player';
  const url = user?.avatar?.url;
  const style = { width: size, height: size, fontSize: Math.max(12, size * 0.38) };
  return url ? (
    <img
      src={url}
      alt={name}
      style={style}
      className={clsx('rounded-full object-cover', ring && 'ring-2 ring-brand-500/40', className)}
    />
  ) : (
    <span
      style={style}
      className={clsx(
        'inline-flex items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-neon-pink font-semibold text-white',
        ring && 'ring-2 ring-brand-500/40',
        className
      )}
    >
      {initials(name) || 'P'}
    </span>
  );
}

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">{eyebrow}</p>}
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-500/10 text-brand-500',
    cyan: 'bg-cyan-500/10 text-cyan-500',
    pink: 'bg-pink-500/10 text-pink-500',
    green: 'bg-emerald-500/10 text-emerald-500',
    amber: 'bg-amber-500/10 text-amber-500',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <span className={clsx('rounded-xl p-2.5', tones[tone] || tones.brand)}>
            <Icon size={20} />
          </span>
        )}
      </div>
    </Card>
  );
}
