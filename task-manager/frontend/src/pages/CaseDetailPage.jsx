import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { casesApi, tasksApi, usersApi } from '../api'
import toast from 'react-hot-toast'

function Badge({ value }) {
  return <span className={`badge badge-${value}`}>{value.replace('_', ' ')}</span>
}

function TaskModal({ caseId, initial, users, onClose, onSave }) {
  const [form, setForm] = useState(
    initial || { name: '', case_id: caseId, assigned_user_id: '', priority: 'medium', status: 'todo', due_date: '' }
  )
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{initial ? 'Edit Task' : 'New Task'}</div>
          <button className="modal-close btn-secondary" onClick={onClose}>✕</button>
        </div>
        <div className="form-group">
          <label>Task name</label>
          <input value={form.name} onChange={set('name')} placeholder="Task name" required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={set('status')}>
              <option value="todo">Todo</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Assign to</label>
            <select value={form.assigned_user_id} onChange={set('assigned_user_id')}>
              <option value="">Unassigned</option>
              {users?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Due date</label>
            <input type="date" value={form.due_date} onChange={set('due_date')} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => onSave({
            ...form,
            assigned_user_id: form.assigned_user_id ? Number(form.assigned_user_id) : null,
            due_date: form.due_date || null,
          })}>Save</button>
        </div>
      </div>
    </div>
  )
}

export default function CaseDetailPage() {
  const { id } = useParams()
  const qc = useQueryClient()
  const [taskModal, setTaskModal] = useState(null)

  const { data: caseData, isLoading: caseLoading } = useQuery({
    queryKey: ['case', id],
    queryFn: () => casesApi.get(id).then((r) => r.data),
  })

  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', { case_id: id }],
    queryFn: () => tasksApi.list({ case_id: id, size: 100 }).then((r) => r.data),
  })

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list().then((r) => r.data),
  })

  const invalidate = () => {
    qc.invalidateQueries(['tasks', { case_id: id }])
    qc.invalidateQueries(['dashboard'])
  }

  const createTask = useMutation({
    mutationFn: (d) => tasksApi.create(d),
    onSuccess: () => { toast.success('Task added'); setTaskModal(null); invalidate() },
    onError: () => toast.error('Failed to add task'),
  })

  const updateTask = useMutation({
    mutationFn: ({ tid, data }) => tasksApi.update(tid, data),
    onSuccess: () => { toast.success('Task updated'); setTaskModal(null); invalidate() },
    onError: () => toast.error('Failed to update task'),
  })

  const deleteTask = useMutation({
    mutationFn: (tid) => tasksApi.delete(tid),
    onSuccess: () => { toast.success('Task deleted'); invalidate() },
    onError: () => toast.error('Failed to delete task'),
  })

  if (caseLoading) return <div className="loading">Loading…</div>
  if (!caseData) return <div className="empty">Case not found</div>

  const handleSaveTask = (form) => {
    if (taskModal === 'create') createTask.mutate(form)
    else updateTask.mutate({ tid: taskModal.id, data: form })
  }

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <Link to="/cases" style={{ color: 'var(--text-muted)', fontSize: 13 }}>← Back to Cases</Link>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h1 className="page-title">{caseData.title}</h1>
            <div style={{ marginTop: 6, display: 'flex', gap: 10, alignItems: 'center' }}>
              <Badge value={caseData.status} />
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                Created {new Date(caseData.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        {caseData.description && (
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>{caseData.description}</p>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Tasks ({tasksData?.total || 0})</div>
          <button className="btn-primary btn-sm" onClick={() => setTaskModal('create')}>+ Add Task</button>
        </div>

        {tasksLoading ? (
          <div className="loading">Loading tasks…</div>
        ) : tasksData?.items?.length === 0 ? (
          <div className="empty">No tasks yet. Add one!</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Assigned to</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasksData?.items?.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 500 }}>{t.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{t.assigned_user?.name || '—'}</td>
                    <td><Badge value={t.priority} /></td>
                    <td><Badge value={t.status} /></td>
                    <td style={{ color: t.due_date && new Date(t.due_date) < new Date() ? 'var(--danger)' : 'var(--text-muted)' }}>
                      {t.due_date || '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-secondary btn-sm" onClick={() => setTaskModal(t)}>Edit</button>
                        <button
                          className="btn-danger btn-sm"
                          onClick={() => { if (confirm('Delete?')) deleteTask.mutate(t.id) }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {taskModal && (
        <TaskModal
          caseId={Number(id)}
          initial={taskModal !== 'create' ? taskModal : null}
          users={users}
          onClose={() => setTaskModal(null)}
          onSave={handleSaveTask}
        />
      )}
    </div>
  )
}
