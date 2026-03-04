import { useMemo, useState } from 'react'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'

export function EmployeesPage() {
  const employees = useAsync(() => api.listEmployees(), [])

  const [form, setForm] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: '',
  })
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const canSubmit = useMemo(() => {
    return (
      form.employee_id.trim() &&
      form.full_name.trim() &&
      form.email.trim() &&
      form.department.trim()
    )
  }, [form])

  async function onCreate() {
    setSubmitting(true)
    setSubmitError(null)
    try {
      await api.createEmployee({
        employee_id: form.employee_id.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
      })
      setForm({ employee_id: '', full_name: '', email: '', department: '' })
      await employees.reload()
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Failed to create employee')
    } finally {
      setSubmitting(false)
    }
  }

  async function onDelete(employee_id: string) {
    const ok = window.confirm(
      `Delete employee "${employee_id}"? This also removes attendance records.`,
    )
    if (!ok) return
    try {
      await api.deleteEmployee(employee_id)
      await employees.reload()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Employees</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create, view, and delete employee records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card
            title="Add employee"
            subtitle="All fields are required. Employee ID must be unique."
          >
            <div className="space-y-3">
              {submitError ? (
                <Alert variant="error" title="Could not create employee">
                  {submitError}
                </Alert>
              ) : null}

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Employee ID
                </label>
                <Input
                  value={form.employee_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, employee_id: e.target.value }))
                  }
                  placeholder="e.g. EMP-0001"
                  autoComplete="off"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Full name
                </label>
                <Input
                  value={form.full_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, full_name: e.target.value }))
                  }
                  placeholder="e.g. Shivam Kumar"
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Email
                </label>
                <Input
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="e.g. shivam@company.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Department
                </label>
                <Input
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  placeholder="e.g. Engineering"
                  autoComplete="organization"
                />
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => void onCreate()}
                  disabled={!canSubmit || submitting}
                  className="w-full"
                >
                  {submitting ? 'Saving…' : 'Create employee'}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card
            title="Employee directory"
            subtitle={
              employees.data
                ? `${employees.data.length} total`
                : 'Stored in the database'
            }
            right={
              <Button
                variant="secondary"
                onClick={() => void employees.reload()}
                disabled={employees.loading}
              >
                Refresh
              </Button>
            }
          >
            {employees.error ? (
              <Alert variant="error" title="Failed to load employees">
                {employees.error}
              </Alert>
            ) : null}

            {employees.loading && !employees.data ? (
              <div className="text-sm text-slate-600">Loading…</div>
            ) : null}

            {employees.data && employees.data.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No employees yet. Create your first employee to begin.
              </div>
            ) : null}

            {employees.data && employees.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-0">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-slate-600">
                      <th className="border-b border-slate-200 px-2 py-2">
                        Employee ID
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2">
                        Name
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2">
                        Email
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2">
                        Department
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {employees.data.map((e) => (
                      <tr key={e.employee_id} className="text-sm">
                        <td className="border-b border-slate-100 px-2 py-3 font-mono text-xs text-slate-900">
                          {e.employee_id}
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3 text-slate-900">
                          {e.full_name}
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3 text-slate-700">
                          {e.email}
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3 text-slate-700">
                          {e.department}
                        </td>
                        <td className="border-b border-slate-100 px-2 py-3 text-right">
                          <Button
                            variant="danger"
                            onClick={() => void onDelete(e.employee_id)}
                          >
                            Delete
                          </Button>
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

