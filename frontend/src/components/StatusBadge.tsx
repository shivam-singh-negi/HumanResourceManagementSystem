export function StatusBadge({ status }: { status: 'Present' | 'Absent' }) {
  const cls =
    status === 'Present'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : 'bg-rose-50 text-rose-700 ring-rose-200'
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ring-1',
        cls,
      ].join(' ')}
    >
      {status}
    </span>
  )
}

