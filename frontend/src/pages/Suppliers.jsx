import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api, { apiError } from '../api'
import { EmptyState, ErrorBox, Field, Modal, Spinner, inputClass } from '../components/ui'

const empty = { name: '', phone: '', address: '' }

export default function Suppliers() {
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
      .get('/suppliers')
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
    setForm({ name: row.name, phone: row.phone || '', address: row.address || '' })
    setFormError('')
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      if (editing) await api.put(`/suppliers/${editing.id}`, form)
      else await api.post('/suppliers', form)
      setEditing(undefined)
      load()
    } catch (err) {
      setFormError(apiError(err))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (row) => {
    if (!confirm(`Hapus pemasok "${row.name}"?`)) return
    try {
      await api.delete(`/suppliers/${row.id}`)
      load()
    } catch (err) {
      alert(apiError(err))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Pemasok</h1>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Tambah Pemasok
        </button>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Belum ada pemasok." />
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Telepon</th>
                <th className="px-4 py-3">Alamat</th>
                <th className="px-4 py-3 text-right">Jumlah Barang</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{row.name}</td>
                  <td className="px-4 py-3 text-gray-600">{row.phone || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{row.address || '-'}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{row.items_count}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(row)} className="rounded p-1 text-blue-600 hover:bg-blue-50" aria-label="Ubah">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => remove(row)} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Hapus">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing !== undefined && (
        <Modal title={editing ? 'Ubah Pemasok' : 'Tambah Pemasok'} onClose={() => setEditing(undefined)}>
          <form onSubmit={save} className="space-y-3">
            {formError && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</div>}
            <Field label="Nama Pemasok">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Telepon">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Alamat">
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} />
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
