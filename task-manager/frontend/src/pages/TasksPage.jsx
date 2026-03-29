import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { tasksApi, casesApi, usersApi } from '../api'
import toast from 'react-hot-toast'

function Badge({ value }) {
  return <span className={`badge badge-${value}`}>{value.replace('_', ' ')}</span>
}

export default function TasksPage() {
  const qc = useQueryClient()
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1 })

  const { data, isLoading } = useQuery({
    queryKey: ['tasks-all', filters],
    queryFn: () =>
      tasksApi
        .list({
          status: filters.status || undefined,
          priority: filters.priority || undefined,
          page: filters.page,
          size: 15,
        })
        .then((r) => r.data),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => tasksApi.update(id, data),
    onSuccess: () => {
      toast.success('Task updated')
      qc.invalidateQueries(['tasks-all'])
      qc.invalidateQueries(['dashboard'])
    },
    onError: () => toast.error('Update failed'),
  })

  const deleteMut = useMutation({
    mutationFn: (id) => tasksApi.delete(id),
    onSuccess: () => {
      toast.success('Task deleted')
      qc.invalidateQueries(['tasks-all'])
    },
    onError: () => toast.error('Delete failed'),
  })

  const cycleStatus = (task) => {
    const next = { todo: 'doing', doing: 'done', done: 'todo' }
    updateMut.mutate({ id: task.id, data: { status: next[task.status] } })
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Tasks</h1>
      </div>

      <div className="filters-bar">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
        >
          <option value="">All statuses</option>
          <option value="todo">Todo</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
        </select>
        <select
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="loading">Loading…</div>
        ) : data?.items?.length === 0 ? (
          <div className="empty">No tasks found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Case</th>
                  <th>Assigned to</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 500 }}>{t.name}</td>
                    <td>
                      <Link to={`/cases/${t.case_id}`} style={{ color: 'var(--primary)' }}>
                        #{t.case_id}
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{t.assigned_user?.name || '—'}</td>
                    <td><Badge value={t.priority} /></td>
                    <td>
                      <button
                        onClick={() => cycleStatus(t)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        title="Click to advance status"
                      >
                        <Badge value={t.status} />
                      </button>
                    </td>
                    <td
                      style={{
                        color:
                          t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done'
                            ? 'var(--danger)'
                            : 'var(--text-muted)',
                        fontWeight: t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done' ? 600 : 400,
                      }}
                    >
                      {t.due_date || '—'}
                    </td>
                    <td>
                      <button
                        className="btn-danger btn-sm"
                        onClick={() => { if (confirm('Delete task?')) deleteMut.mutate(t.id) }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <div className="pagination">
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{data.total} total</span>
            <button
              className="btn-secondary btn-sm"
              disabled={filters.page === 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            >
              ← Prev
            </button>
            <span style={{ fontSize: 13 }}>Page {filters.page}</span>
            <button
              className="btn-secondary btn-sm"
              disabled={filters.page * 15 >= data.total}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
