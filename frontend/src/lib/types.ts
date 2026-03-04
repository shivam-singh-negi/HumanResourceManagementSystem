export type Employee = {
  employee_id: string
  full_name: string
  email: string
  department: string
  created_at: string
}

export type AttendanceStatus = 'Present' | 'Absent'

export type AttendanceRecord = {
  id: string
  employee_id: string
  date: string
  status: AttendanceStatus
  updated_at: string
}

export type DashboardSummary = {
  employees_total: number
  attendance_today_present: number
  attendance_today_absent: number
  attendance_today_marked: number
  date: string
}

