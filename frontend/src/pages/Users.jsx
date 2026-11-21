import { useEffect, useState } from 'react'
import { Plus, UserX } from 'lucide-react'
import api, { apiError } from '../api'
import { EmptyState, ErrorBox, Field, Modal, Spinner, inputClass } from '../components/ui'

const ROLES = [
  { value: 'admin_gudang', label: 'Admin Gudang' },
  { value: 'manajer', label: 'Manajer / Pemilik' },
  { value: 'staf_pembelian', label: 'Staf Pembelian' },
  { value: 'administrator', label: 'Administrator Sistem' },
]

const empty = { name: '', email: '', password: '', role: 'admin_gudang' }

export default function Users() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(undefined)
  const [form, setForm] = useState(empty)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    setError('')
    api
      .get('/users')
      .then(({ data }) => setRows(data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setEditing(null)
    setForm(empty)
    setFormError('')
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({ name: row.name, email: row.email, password: '', role: row.role })
    setFormError('')
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      if (editing) await api.put(`/users/${editing.id}`, form)
      else await api.post('/users', form)
      setEditing(undefined)
      load()
    } catch (err) {
      setFormError(apiError(err))
    } finally {
      setSaving(false)
    }
  }

  const deactivate = async (row) => {
    if (!confirm(`Nonaktifkan pengguna "${row.name}"?`)) return
    try {
      await api.delete(`/users/${row.id}`)
      load()
    } catch (err) {
      alert(apiError(err))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Pengguna</h1>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Tambah Pengguna
        </button>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Belum ada pengguna." />
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{row.name}</td>
                  <td className="px-4 py-3 text-gray-600">{row.email}</td>
                  <td className="px-4 py-3 text-gray-600">{ROLES.find((r) => r.value === row.role)?.label || row.role}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${row.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                      {row.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(row)} className="rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">Ubah</button>
                      {row.is_active && (
                        <button onClick={() => deactivate(row)} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Nonaktifkan">
                          <UserX className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing !== undefined && (
        <Modal title={editing ? 'Ubah Pengguna' : 'Tambah Pengguna'} onClose={() => setEditing(undefined)}>
          <form onSubmit={save} className="space-y-3">
            {formError && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</div>}
            <Field label="Nama">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Email">
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            </Field>
            <Field label={editing ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}>
              <input type="password" minLength={8} required={!editing} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Peran">
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
                {ROLES.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
              </select>
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(undefined)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Batal</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">Simpan</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
