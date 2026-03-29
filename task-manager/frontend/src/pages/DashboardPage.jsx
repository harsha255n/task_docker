import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { dashboardApi } from '../api'

const CASE_COLORS = ['#4f46e5', '#f59e0b', '#22c55e']
const TASK_COLORS = ['#94a3b8', '#f59e0b', '#22c55e']

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.stats().then((r) => r.data),
  })

  if (isLoading) return <div className="loading">Loading…</div>

  const caseData = [
    { name: 'Open', value: data.open_cases },
    { name: 'In Progress', value: data.in_progress_cases },
    { name: 'Closed', value: data.closed_cases },
  ]

  const taskData = [
    { name: 'Todo', value: data.todo_tasks },
    { name: 'Doing', value: data.doing_tasks },
    { name: 'Done', value: data.done_tasks },
  ]

  const barData = [
    { name: 'Open', cases: data.open_cases, tasks: data.todo_tasks },
    { name: 'Active', cases: data.in_progress_cases, tasks: data.doing_tasks },
    { name: 'Done', cases: data.closed_cases, tasks: data.done_tasks },
  ]

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Cases', value: data.total_cases, color: '#4f46e5' },
          { label: 'Open Cases', value: data.open_cases, color: '#3b82f6' },
          { label: 'In Progress', value: data.in_progress_cases, color: '#f59e0b' },
          { label: 'Closed Cases', value: data.closed_cases, color: '#22c55e' },
          { label: 'Total Tasks', value: data.total_tasks, color: '#4f46e5' },
          { label: 'Overdue Tasks', value: data.overdue_tasks, color: '#ef4444' },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="charts-row">
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Cases by status</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={caseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {caseData.map((_, i) => <Cell key={i} fill={CASE_COLORS[i]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Tasks by status</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={taskData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {taskData.map((_, i) => <Cell key={i} fill={TASK_COLORS[i]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>Cases vs Tasks overview</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="cases" name="Cases" fill="#4f46e5" radius={[4,4,0,0]} />
            <Bar dataKey="tasks" name="Tasks" fill="#22c55e" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
