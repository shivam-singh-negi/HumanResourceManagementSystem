import type {
  AttendanceRecord,
  AttendanceStatus,
  DashboardSummary,
  Employee,
} from './types'

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  'http://localhost:8000'

type ApiErrorPayload = { message?: string; detail?: unknown }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!res.ok) {
    let payload: ApiErrorPayload | null = null
    try {
      payload = (await res.json()) as ApiErrorPayload
    } catch {
      payload = null
    }

    const message =
      payload?.message ??
      (typeof payload?.detail === 'string' ? payload.detail : undefined) ??
      `Request failed (${res.status})`

    throw new Error(message)
  }

  return (await res.json()) as T
}

export const api = {
  async health(): Promise<{ status: 'ok' }> {
    return request('/health')
  },

  async dashboardSummary(): Promise<DashboardSummary> {
    return request('/dashboard/summary')
  },

  async listEmployees(): Promise<Employee[]> {
    return request('/employees')
  },

  async createEmployee(input: {
    employee_id: string
    full_name: string
    email: string
    department: string
  }): Promise<Employee> {
    return request('/employees', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async deleteEmployee(employee_id: string): Promise<{ deleted: true }> {
    return request(`/employees/${encodeURIComponent(employee_id)}`, {
      method: 'DELETE',
    })
  },

  async upsertAttendance(input: {
    employee_id: string
    date: string
    status: AttendanceStatus
  }): Promise<AttendanceRecord> {
    return request('/attendance', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async listAttendance(params: {
    employee_id: string
    from_date?: string
    to_date?: string
  }): Promise<AttendanceRecord[]> {
    const qs = new URLSearchParams()
    if (params.from_date) qs.set('from_date', params.from_date)
    if (params.to_date) qs.set('to_date', params.to_date)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return request(
      `/employees/${encodeURIComponent(params.employee_id)}/attendance${suffix}`,
    )
  },
}

