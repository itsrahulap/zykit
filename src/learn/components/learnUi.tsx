// Small presentational pieces shared by the Learn home, subject, progress and bookmarks pages.

import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from '../../shared/ui/ui';

export const primaryLinkClass =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-ink ring-1 ring-inset ring-primary-edge hover:bg-primary-hover pointer-coarse:min-h-11 sm:text-base';
export const secondaryLinkClass =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 ring-1 ring-inset ring-field-edge hover:bg-slate-50 pointer-coarse:min-h-11 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800';
export const cardClass = 'rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900';
export const cardLinkClass = `${cardClass} transition-shadow hover:border-primary-edge hover:shadow-lg hover:shadow-slate-900/5 motion-reduce:transition-none dark:hover:border-slate-700`;

export const TONES = [
  { chip: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', bar: 'border-t-sky-400' },
  { chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', bar: 'border-t-violet-400' },
  { chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', bar: 'border-t-emerald-500' },
  { chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', bar: 'border-t-amber-400' },
  { chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', bar: 'border-t-rose-400' },
  { chip: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300', bar: 'border-t-cyan-400' },
  { chip: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300', bar: 'border-t-fuchsia-400' },
  { chip: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', bar: 'border-t-orange-400' },
] as const;

export const toneFor = (key: string | number) =>
  TONES[(typeof key === 'number' ? key : [...key].reduce((n, c) => n + c.charCodeAt(0), 0)) % TONES.length];

export const heroClass =
  'rounded-3xl border border-emerald-200/70 bg-linear-to-br from-emerald-50 via-sky-50 to-violet-50 p-5 sm:p-8 dark:border-slate-800 dark:from-emerald-950/60 dark:via-slate-900 dark:to-violet-950/40';

export function SectionHeading({ id, children, action }: { id: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-emerald-200 pb-3 dark:border-emerald-900/60">
      <h2 id={id} className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className={`${cardClass} border-t-4 px-5 py-4 ${toneFor(label).bar}`}>
      <dt className="eyebrow text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight text-slate-900 dark:text-white">{value}</dd>
      {hint && <dd className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{hint}</dd>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: IconName; title: string; children?: ReactNode; action?: { to: string; label: string } }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      {children && <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{children}</p>}
      {action && (
        <Link to={action.to} className={`${primaryLinkClass} mt-6`}>
          {action.label} <Icon name="arrow" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
