import { Card } from '../components/Card'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
    </div>
  )
}

export function DashboardPage() {
  const summary = useAsync(() => api.dashboardSummary(), [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Quick overview of employees and today’s attendance.
        </p>
      </div>

      <Card
        title="Summary"
        subtitle={
          summary.data ? `As of ${summary.data.date}` : 'Latest server snapshot'
        }
        right={
          <Button
            variant="secondary"
            onClick={() => void summary.reload()}
            disabled={summary.loading}
          >
            Refresh
          </Button>
        }
      >
        {summary.error ? (
          <Alert variant="error" title="Failed to load summary">
            {summary.error}
          </Alert>
        ) : null}

        {summary.loading && !summary.data ? (
          <div className="text-sm text-slate-600">Loading…</div>
        ) : null}

        {summary.data ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total employees" value={summary.data.employees_total} />
            <Stat
              label="Attendance marked (today)"
              value={summary.data.attendance_today_marked}
            />
            <Stat
              label="Present (today)"
              value={summary.data.attendance_today_present}
            />
            <Stat
              label="Absent (today)"
              value={summary.data.attendance_today_absent}
            />
          </div>
        ) : null}
      </Card>
    </div>
  )
}

