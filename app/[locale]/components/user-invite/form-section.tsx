import type { ReactNode } from 'react'

export function FormSection({ title, badge, children }: { title: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-bg-surface p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="h-1.5 w-1.5 rounded-full bg-coral-500" />
        <span className="text-xs font-semibold uppercase tracking-wide text-coral-600">{title}</span>
        {badge ?? <span className="h-px flex-1 bg-line ml-2" />}
      </div>
      {children}
    </section>
  )
}

export function SelectedCountBadge({ label }: { label: string }) {
  return (
    <span className="ml-auto text-xs font-semibold px-2.5 py-1 rounded-full bg-coral-50 text-coral-600">
      {label}
    </span>
  )
}
