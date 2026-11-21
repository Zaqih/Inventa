import { useCallback, useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import api, { apiError } from '../api'
import { EmptyState, ErrorBox, Field, Pagination, Spinner, inputClass } from '../components/ui'

const TYPE_LABEL = { in: 'Masuk', out: 'Keluar', opname: 'Opname' }

export default function Reports() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ from: '', to: '', type: '' })

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api
      .get('/reports', { params: { ...filters, page } })
      .then(({ data }) => {
        setRows(data.data)
        setMeta(data)
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [filters, page])

  useEffect(load, [load])

  const exportCsv = async () => {
    try {
      const { data } = await api.get('/reports/export', {
        params: filters,
        responseType: 'blob',
      })
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'laporan-transaksi.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert(apiError(err))
    }
  }

  const totalIn = rows.filter((r) => r.type === 'in').reduce((sum, r) => sum + r.quantity, 0)
  const totalOut = rows.filter((r) => r.type === 'out').reduce((sum, r) => sum + r.quantity, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Laporan Transaksi</h1>
        <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900">
          <Download className="h-4 w-4" /> Ekspor CSV (Excel)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-4">
        <Field label="Dari Tanggal">
          <input type="date" value={filters.from} onChange={(e) => { setFilters({ ...filters, from: e.target.value }); setPage(1) }} className={inputClass} />
        </Field>
        <Field label="Sampai Tanggal">
          <input type="date" value={filters.to} onChange={(e) => { setFilters({ ...filters, to: e.target.value }); setPage(1) }} className={inputClass} />
        </Field>
        <Field label="Jenis">
          <select value={filters.type} onChange={(e) => { setFilters({ ...filters, type: e.target.value }); setPage(1) }} className={inputClass}>
            <option value="">Semua</option>
            <option value="in">Barang Masuk</option>
            <option value="out">Barang Keluar</option>
            <option value="opname">Opname</option>
          </select>
        </Field>
        <div className="flex items-end text-xs text-gray-500">
          Halaman ini: +{totalIn} masuk, -{totalOut} keluar
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Tidak ada transaksi pada rentang ini." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Barang</th>
                  <th className="px-4 py-3">Jenis</th>
                  <th className="px-4 py-3 text-right">Jumlah</th>
                  <th className="px-4 py-3 text-right">Stok</th>
                  <th className="px-4 py-3">Petugas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{new Date(row.date).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{row.item?.name}</p>
                      <p className="font-mono text-xs text-gray-400">{row.item?.sku}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        row.type === 'in' ? 'bg-green-100 text-green-800' : row.type === 'out' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {TYPE_LABEL[row.type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">{row.quantity} {row.item?.unit}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{row.stock_before} → {row.stock_after}</td>
                    <td className="px-4 py-3 text-gray-600">{row.user?.name}</td>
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
