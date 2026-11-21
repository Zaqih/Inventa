import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api, { apiError } from '../api'
import { EmptyState, ErrorBox, Field, Modal, Pagination, Spinner, StockBadge, inputClass } from '../components/ui'

const emptyForm = { name: '', sku: '', unit: 'pcs', category_id: '', supplier_id: '', stock_current: 0, stock_min: 0 }

export default function Items() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [lowOnly, setLowOnly] = useState(false)
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api
      .get('/items', { params: { search, page, low_stock: lowOnly ? 1 : undefined } })
      .then(({ data }) => {
        setRows(data.data)
        setMeta(data)
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [search, page, lowOnly])

  useEffect(() => {
    const timer = setTimeout(load, 300)
    return () => clearTimeout(timer)
  }, [load])

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => {})
    api.get('/suppliers').then(({ data }) => setSuppliers(data)).catch(() => {})
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      sku: item.sku,
      unit: item.unit,
      category_id: item.category_id || '',
      supplier_id: item.supplier_id || '',
      stock_current: item.stock_current,
      stock_min: item.stock_min,
    })
    setFormError('')
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    const payload = {
      ...form,
      category_id: form.category_id || null,
      supplier_id: form.supplier_id || null,
      stock_min: Number(form.stock_min) || 0,
      stock_current: Number(form.stock_current) || 0,
    }
    try {
      if (editing) {
        await api.put(`/items/${editing.id}`, payload)
      } else {
        await api.post('/items', payload)
      }
      setEditing(undefined)
      load()
    } catch (err) {
      setFormError(apiError(err))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item) => {
    if (!confirm(`Hapus barang "${item.name}"?`)) return
    try {
      await api.delete(`/items/${item.id}`)
      load()
    } catch (err) {
      alert(apiError(err))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Data Barang</h1>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Tambah Barang
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder="Cari nama atau SKU..."
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={lowOnly} onChange={(e) => { setLowOnly(e.target.checked); setPage(1) }} />
          Hanya stok menipis
        </label>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Tidak ada barang yang cocok." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Pemasok</th>
                  <th className="px-4 py-3 text-right">Stok</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{item.sku}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.category?.name || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{item.supplier?.name || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={item.stock_current <= item.stock_min ? 'font-semibold text-red-600' : 'text-gray-800'}>
                        {item.stock_current} {item.unit}
                      </span>
                      <span className="ml-1 text-xs text-gray-400">/ min {item.stock_min}</span>
                    </td>
                    <td className="px-4 py-3"><StockBadge item={item} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(item)} className="rounded p-1 text-blue-600 hover:bg-blue-50" aria-label="Ubah">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => remove(item)} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Hapus">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </div>

      {editing !== undefined && (
        <Modal title={editing ? 'Ubah Barang' : 'Tambah Barang'} onClose={() => setEditing(undefined)}>
          <form onSubmit={save} className="space-y-3">
            {formError && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</div>}
            <Field label="Nama Barang">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="SKU">
                <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Satuan">
                <input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputClass} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Kategori">
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={inputClass}>
                  <option value="">-</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Pemasok">
                <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} className={inputClass}>
                  <option value="">-</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Stok Saat Ini">
                <input type="number" min="0" disabled={!!editing} value={form.stock_current} onChange={(e) => setForm({ ...form, stock_current: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Stok Minimum">
                <input type="number" min="0" value={form.stock_min} onChange={(e) => setForm({ ...form, stock_min: e.target.value })} className={inputClass} />
              </Field>
            </div>
            {editing && <p className="text-xs text-gray-500">Stok hanya berubah lewat transaksi atau stock opname.</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(undefined)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Batal</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
