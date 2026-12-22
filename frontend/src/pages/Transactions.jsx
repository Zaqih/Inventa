import { useCallback, useEffect, useState } from 'react'
import api, { apiError } from '../api'
import { validateTransaction } from '../lib/validation'
import { EmptyState, ErrorBox, Field, Pagination, Spinner, inputClass } from '../components/ui'

const CONFIG = {
  in: { title: 'Barang Masuk', subtitle: 'Catat penerimaan barang dari pemasok.', button: 'Catat Barang Masuk', color: 'bg-green-600 hover:bg-green-700' },
  out: { title: 'Barang Keluar', subtitle: 'Catat pengeluaran barang dari gudang.', button: 'Catat Barang Keluar', color: 'bg-red-600 hover:bg-red-700' },
  opname: { title: 'Stock Opname', subtitle: 'Sesuaikan stok sistem dengan hasil hitung fisik.', button: 'Simpan Opname', color: 'bg-blue-600 hover:bg-blue-700' },
}

export default function Transactions({ type }) {
  const config = CONFIG[type]
  const [items, setItems] = useState([])
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ item_id: '', reference_no: '', quantity: 1, date: new Date().toISOString().slice(0, 10), notes: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadRows = useCallback(() => {
    setLoading(true)
    setError('')
    api
      .get('/transactions', { params: { type, page } })
      .then(({ data }) => {
        setRows(data.data)
        setMeta(data)
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [type, page])

  useEffect(() => {
    loadRows()
  }, [loadRows])

  useEffect(() => {
    api.get('/items', { params: { per_page: 100 } }).then(({ data }) => setItems(data.data)).catch(() => {})
  }, [])

  const selected = items.find((item) => String(item.id) === String(form.item_id))

  const submit = async (e) => {
    e.preventDefault()
    setFormError('')

    const message = validateTransaction({ type, quantity: form.quantity, selected })
    if (message) return setFormError(message)

    setSaving(true)
    try {
      await api.post('/transactions', { ...form, type, quantity: Number(form.quantity) })
      setForm({ item_id: '', reference_no: '', quantity: 1, date: form.date, notes: '' })
      setPage(1)
      loadRows()
      api.get('/items', { params: { per_page: 100 } }).then(({ data }) => setItems(data.data))
    } catch (err) {
      setFormError(apiError(err))
    } finally {
      setSaving(false)
    }
  }

  const qtyLabel = type === 'opname' ? 'Stok Hasil Hitung Fisik' : 'Jumlah'
  const dateCompact = (form.date || new Date().toISOString().slice(0, 10)).replaceAll('-', '')
  const refPrefix = type === 'in' ? 'IN' : type === 'out' ? 'OUT' : 'OPN'
  const refPlaceholder = `Otomatis (${refPrefix}-${dateCompact}-0001)`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{config.title}</h1>
        <p className="text-sm text-gray-500">{config.subtitle}</p>
      </div>

      <form onSubmit={submit} className="space-y-3 rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
        {formError && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <Field label="Barang">
              <select required value={form.item_id} onChange={(e) => setForm({ ...form, item_id: e.target.value })} className={inputClass}>
                <option value="">Pilih barang...</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} - {item.name} (stok: {item.stock_current} {item.unit})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="No. Dokumen (Otomatis / Opsional)">
            <input
              value={form.reference_no}
              onChange={(e) => setForm({ ...form, reference_no: e.target.value })}
              placeholder={refPlaceholder}
              className={inputClass}
            />
          </Field>
          <Field label={qtyLabel}>
            <input type="number" min={type === 'opname' ? '0' : '1'} required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <Field label="Tanggal">
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
          </Field>
          <div className="md:col-span-3">
            <Field label="Catatan (opsional)">
              <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} placeholder="Keterangan transaksi..." />
            </Field>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {selected ? `Stok saat ini: ${selected.stock_current} ${selected.unit}` : 'Stok dihitung oleh server setelah disimpan.'}
          </p>
          <button type="submit" disabled={saving} className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${config.color}`}>
            {saving ? 'Menyimpan...' : config.button}
          </button>
        </div>
      </form>

      {error && <ErrorBox message={error} onRetry={loadRows} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700">Riwayat {config.title}</h2>
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Belum ada transaksi." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">No. Referensi</th>
                  <th className="px-4 py-3">Barang</th>
                  <th className="px-4 py-3 text-right">Jumlah</th>
                  <th className="px-4 py-3 text-right">Stok Awal → Akhir</th>
                  <th className="px-4 py-3">Petugas</th>
                  <th className="px-4 py-3">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{new Date(row.date).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700 whitespace-nowrap">{row.reference_no || '-'}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{row.item?.name}</p>
                      <p className="font-mono text-xs text-gray-400">{row.item?.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      {type === 'in' ? '+' : type === 'out' ? '-' : ''}
                      {row.quantity} {row.item?.unit}
                      {type === 'opname' && (
                        <span className={`block text-xs font-normal ${row.stock_after - row.stock_before < 0 ? 'text-red-500' : 'text-blue-500'}`}>
                          ({row.stock_after - row.stock_before >= 0 ? '+' : ''}{row.stock_after - row.stock_before})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">{row.stock_before} → {row.stock_after}</td>
                    <td className="px-4 py-3 text-gray-600">{row.user?.name}</td>
                    <td className="px-4 py-3 text-gray-500">{row.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </div>
    </div>
  )
}
