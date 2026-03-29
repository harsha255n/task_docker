import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { casesApi } from '../api'
import toast from 'react-hot-toast'

function Badge({ value }) {
  return <span className={`badge badge-${value}`}>{value.replace('_', ' ')}</span>
}

function CaseModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || { title: '', description: '', status: 'open' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{initial ? 'Edit Case' : 'New Case'}</div>
          <button className="modal-close btn-secondary" onClick={onClose}>✕</button>
        </div>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={set('title')} placeholder="Case title" required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Optional description" />
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={form.status} onChange={set('status')}>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => onSave(form)}>Save</button>
        </div>
      </div>
    </div>
  )
}

export default function CasesPage() {
  const qc = useQueryClient()
  const [filters, setFilters] = useState({ status: '', search: '', page: 1 })
  const [modal, setModal] = useState(null) // null | 'create' | { case }

  const { data, isLoading } = useQuery({
    queryKey: ['cases', filters],
    queryFn: () => casesApi.list({ ...filters, status: filters.status || undefined }).then((r) => r.data),
  })

  const invalidate = () => qc.invalidateQueries(['cases'])

  const createMut = useMutation({
    mutationFn: (d) => casesApi.create(d),
    onSuccess: () => { toast.success('Case created'); setModal(null); invalidate() },
    onError: () => toast.error('Failed to create case'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => casesApi.update(id, data),
    onSuccess: () => { toast.success('Case updated'); setModal(null); invalidate() },
    onError: () => toast.error('Failed to update case'),
  })

  const deleteMut = useMutation({
    mutationFn: (id) => casesApi.delete(id),
    onSuccess: () => { toast.success('Case deleted'); invalidate() },
    onError: () => toast.error('Failed to delete case'),
  })

  const handleSave = (form) => {
    if (modal === 'create') createMut.mutate(form)
    else updateMut.mutate({ id: modal.id, data: form })
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Cases</h1>
        <button className="btn-primary" onClick={() => setModal('create')}>+ New Case</button>
      </div>

      <div className="filters-bar">
        <input
          placeholder="Search title…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
        />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="loading">Loading…</div>
        ) : data?.items?.length === 0 ? (
          <div className="empty">No cases found. Create one!</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.map((c) => (
                  <tr key={c.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>#{c.id}</td>
                    <td>
                      <Link to={`/cases/${c.id}`} style={{ color: 'var(--primary)', fontWeight: 500 }}>
                        {c.title}
                      </Link>
                    </td>
                    <td><Badge value={c.status} /></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-secondary btn-sm" onClick={() => setModal(c)}>Edit</button>
                        <button
                          className="btn-danger btn-sm"
                          onClick={() => { if (confirm('Delete this case?')) deleteMut.mutate(c.id) }}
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

        {data && (
          <div className="pagination">
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              {data.total} total
            </span>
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
              disabled={filters.page * 10 >= data.total}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {modal && (
        <CaseModal
          initial={modal !== 'create' ? modal : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
