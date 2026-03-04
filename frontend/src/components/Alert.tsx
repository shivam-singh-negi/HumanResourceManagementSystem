import type { ReactNode } from 'react'

export function Alert({
  variant = 'info',
  title,
  children,
}: {
  variant?: 'info' | 'error'
  title: string
  children?: ReactNode
}) {
  const cls =
    variant === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-900'
      : 'border-slate-200 bg-slate-50 text-slate-900'

  return (
    <div className={['rounded-lg border px-4 py-3', cls].join(' ')}>
      <div className="text-sm font-semibold">{title}</div>
      {children ? <div className="mt-1 text-sm opacity-90">{children}</div> : null}
    </div>
  )
}

