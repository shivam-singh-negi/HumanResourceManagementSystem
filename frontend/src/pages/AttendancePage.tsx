import { useMemo, useState } from 'react'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { StatusBadge } from '../components/StatusBadge'
import { api } from '../lib/api'
import type { AttendanceStatus } from '../lib/types'
import { useAsync } from '../lib/useAsync'

function todayISO() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function AttendancePage() {
  const employees = useAsync(() => api.listEmployees(), [])
  const [employeeId, setEmployeeId] = useState<string>('')

  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  const attendance = useAsync(
    async () => {
      if (!employeeId) return []
      return api.listAttendance({
        employee_id: employeeId,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      })
    },
    [employeeId, fromDate, toDate],
  )

  const [markDate, setMarkDate] = useState<string>(todayISO())
  const [markStatus, setMarkStatus] = useState<AttendanceStatus>('Present')
  const [marking, setMarking] = useState(false)
  const [markError, setMarkError] = useState<string | null>(null)

  const totalPresent = useMemo(() => {
    if (!attendance.data) return 0
    return attendance.data.filter((r) => r.status === 'Present').length
  }, [attendance.data])

  async function onMark() {
    if (!employeeId) {
      setMarkError('Select an employee first.')
      return
    }
    if (!markDate) {
      setMarkError('Select a date.')
      return
    }
    setMarking(true)
    setMarkError(null)
    try {
      await api.upsertAttendance({
        employee_id: employeeId,
        date: markDate,
        status: markStatus,
      })
      await attendance.reload()
    } catch (e) {
      setMarkError(e instanceof Error ? e.message : 'Failed to mark attendance')
    } finally {
      setMarking(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Attendance</h1>
        <p className="mt-1 text-sm text-slate-600">
          Mark daily attendance and view history for each employee.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card title="Mark attendance" subtitle="Updates the record if it already exists for that date.">
            <div className="space-y-3">
              {employees.error ? (
                <Alert variant="error" title="Failed to load employees">
                  {employees.error}
                </Alert>
              ) : null}

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Employee
                </label>
                <Select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                >
                  <option value="">Select…</option>
                  {(employees.data ?? []).map((e) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.employee_id} — {e.full_name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={markDate}
                    onChange={(e) => setMarkDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Status
                  </label>
                  <Select
                    value={markStatus}
                    onChange={(e) =>
                      setMarkStatus(e.target.value as AttendanceStatus)
                    }
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                  </Select>
                </div>
              </div>

              {markError ? (
                <Alert variant="error" title="Could not mark attendance">
                  {markError}
                </Alert>
              ) : null}

              <div className="pt-2">
                <Button
                  onClick={() => void onMark()}
                  disabled={marking || !employeeId}
                  className="w-full"
                >
                  {marking ? 'Saving…' : 'Save attendance'}
                </Button>
              </div>
            </div>
          </Card>

          <div className="mt-6">
            <Card title="Filters (optional)" subtitle="Bonus: filter history by date range.">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    From
                  </label>
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    disabled={!employeeId}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">To</label>
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    disabled={!employeeId}
                  />
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setFromDate('')
                    setToDate('')
                  }}
                  disabled={!employeeId}
                >
                  Clear
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void attendance.reload()}
                  disabled={!employeeId || attendance.loading}
                >
                  Refresh
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Card
            title="Attendance records"
            subtitle={
              employeeId
                ? `Total present days in view: ${totalPresent}`
                : 'Select an employee to view their records'
            }
          >
            {!employeeId ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                Choose an employee to see attendance history.
              </div>
            ) : null}

            {employeeId && attendance.error ? (
              <Alert variant="error" title="Failed to load attendance">
                {attendance.error}
              </Alert>
            ) : null}

            {employeeId && attendance.loading && !attendance.data ? (
              <div className="text-sm text-slate-600">Loading…</div>
            ) : null}

            {employeeId && attendance.data && attendance.data.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No attendance records yet for this employee.
              </div>
            ) : null}

            {employeeId && attendance.data && attendance.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-0">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-slate-600">
                      <th className="border-b border-slate-200 px-2 py-2">
                        Date
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2">
                        Status
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2">
                        Updated
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.data.map((r) => (
                      <tr key={r.id} className="text-sm">
                        <td className="border-b border-slate-100 px-2 py-3 font-mono text-xs text-slate-900">
                          {r.date}
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3 text-slate-600">
                          {new Date(r.updated_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  )
}

