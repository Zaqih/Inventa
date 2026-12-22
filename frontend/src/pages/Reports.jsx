import { useCallback, useEffect, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import api, { apiError } from '../api'
import { EmptyState, ErrorBox, Field, Pagination, Spinner, inputClass } from '../components/ui'

const TYPE_LABEL = { in: 'Masuk', out: 'Keluar', opname: 'Opname' }

export default function Reports() {
  const [rows, setRows] = useState([])
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ from: '', to: '', type: '', item_id: '', reference_no: '' })

  useEffect(() => {
    api.get('/items', { params: { per_page: 100 } }).then(({ data }) => setItems(data.data)).catch(() => {})
  }, [])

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

  const handlePrint = () => {
    window.print()
  }

  const totalIn = rows.filter((r) => r.type === 'in').reduce((sum, r) => sum + r.quantity, 0)
  const totalOut = rows.filter((r) => r.type === 'out').reduce((sum, r) => sum + r.quantity, 0)
  const selectedItem = items.find((item) => String(item.id) === String(filters.item_id))
  const periodLabel =
    filters.from || filters.to
      ? `${filters.from ? new Date(filters.from).toLocaleDateString('id-ID') : 'Awal'} s/d ${filters.to ? new Date(filters.to).toLocaleDateString('id-ID') : 'Sekarang'}`
      : 'Semua Periode'
  const printedAt = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="space-y-4">
      {/* Kop Laporan Khusus Cetak PDF */}
      <div className="hidden print:block border-b-2 border-teal-700 pb-3 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-teal-700">INVENTA — Sistem Informasi Inventory</p>
            <h1 className="text-xl font-bold text-gray-900 mt-0.5">Laporan Transaksi &amp; Kartu Stok</h1>
          </div>
          <div className="text-right text-xs text-gray-600">
            <p>Dicetak: <span className="font-semibold text-gray-800">{printedAt}</span></p>
            <p>Halaman data: <span className="font-semibold text-gray-800">{meta?.current_page || 1} / {meta?.last_page || 1}</span></p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2 text-[11px] text-gray-700">
          <div><span className="text-gray-500">Periode:</span> <strong>{periodLabel}</strong></div>
          <div><span className="text-gray-500">Barang:</span> <strong>{selectedItem ? `${selectedItem.sku} - ${selectedItem.name}` : 'Semua Barang'}</strong></div>
          <div><span className="text-gray-500">Jenis:</span> <strong>{filters.type ? TYPE_LABEL[filters.type] : 'Semua Jenis'}</strong></div>
          <div><span className="text-gray-500">No. Referensi:</span> <strong>{filters.reference_no || 'Semua'}</strong></div>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Laporan Transaksi &amp; Kartu Stok</h1>
          <p className="text-sm text-gray-500">Rekapitulasi mutasi barang masuk, keluar, dan penyesuaian opname.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Printer className="h-4 w-4" /> Cetak PDF
          </button>
          <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700">
            <Download className="h-4 w-4" /> Ekspor CSV (Excel)
          </button>
        </div>
      </div>

      <div className="no-print grid grid-cols-1 gap-3 rounded-lg border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-5">
        <Field label="Dari Tanggal">
          <input type="date" value={filters.from} onChange={(e) => { setFilters({ ...filters, from: e.target.value }); setPage(1) }} className={inputClass} />
        </Field>
        <Field label="Sampai Tanggal">
          <input type="date" value={filters.to} onChange={(e) => { setFilters({ ...filters, to: e.target.value }); setPage(1) }} className={inputClass} />
        </Field>
        <Field label="Filter Barang (Kartu Stok)">
          <select value={filters.item_id} onChange={(e) => { setFilters({ ...filters, item_id: e.target.value }); setPage(1) }} className={inputClass}>
            <option value="">Semua Barang</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.sku} - {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Jenis Mutasi">
          <select value={filters.type} onChange={(e) => { setFilters({ ...filters, type: e.target.value }); setPage(1) }} className={inputClass}>
            <option value="">Semua Jenis</option>
            <option value="in">Barang Masuk</option>
            <option value="out">Barang Keluar</option>
            <option value="opname">Stock Opname</option>
          </select>
        </Field>
        <Field label="No. Referensi">
          <input
            placeholder="Cari No. Dokumen..."
            value={filters.reference_no}
            onChange={(e) => { setFilters({ ...filters, reference_no: e.target.value }); setPage(1) }}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-600 bg-slate-100 px-4 py-2 rounded-lg print:rounded print:border print:border-gray-300 print:bg-gray-50">
        <span>Ringkasan Transaksi ({rows.length} baris):</span>
        <div className="flex gap-4">
          <span className="font-semibold text-green-700">Total Masuk: +{totalIn}</span>
          <span className="font-semibold text-red-700">Total Keluar: -{totalOut}</span>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm print:overflow-visible print:rounded-none print:border-gray-300 print:shadow-none">
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState message="Tidak ada transaksi pada filter ini." />
        ) : (
          <div className="overflow-x-auto print-table-wrap">
            <table className="min-w-full divide-y divide-gray-200 text-sm print:text-[11px]">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500 print:bg-gray-100 print:text-[10px] print:text-gray-700">
                <tr>
                  <th className="px-4 py-3 print:px-2 print:py-2 whitespace-nowrap">Tanggal</th>
                  <th className="px-4 py-3 print:px-2 print:py-2 whitespace-nowrap">No. Referensi</th>
                  <th className="px-4 py-3 print:px-2 print:py-2">Barang</th>
                  <th className="px-4 py-3 print:px-2 print:py-2 whitespace-nowrap">Jenis</th>
                  <th className="px-4 py-3 print:px-2 print:py-2 text-right whitespace-nowrap">Jumlah</th>
                  <th className="px-4 py-3 print:px-2 print:py-2 text-right whitespace-nowrap">Stok Awal → Akhir</th>
                  <th className="px-4 py-3 print:px-2 print:py-2 whitespace-nowrap">Petugas</th>
                  <th className="px-4 py-3 print:px-2 print:py-2">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 print:divide-gray-200">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 print:px-2 print:py-1.5 text-gray-600 whitespace-nowrap">{new Date(row.date).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 font-mono text-xs print:text-[10px] text-gray-700 whitespace-nowrap">{row.reference_no || '-'}</td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5">
                      <p className="font-medium text-gray-800">{row.item?.name}</p>
                      <p className="font-mono text-xs print:text-[10px] text-gray-400 print:text-gray-500">{row.item?.sku}</p>
                    </td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 whitespace-nowrap">
                      <span className={`rounded-full px-2 py-0.5 text-xs print:text-[10px] font-semibold ${
                        row.type === 'in' ? 'bg-green-100 text-green-800' : row.type === 'out' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {TYPE_LABEL[row.type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 text-right font-semibold text-gray-800 whitespace-nowrap">
                      {row.type === 'in' ? '+' : row.type === 'out' ? '-' : ''}
                      {row.quantity} {row.item?.unit}
                    </td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 text-right text-gray-600 whitespace-nowrap">{row.stock_before} → {row.stock_after}</td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 text-gray-600 whitespace-nowrap">{row.user?.name}</td>
                    <td className="px-4 py-3 print:px-2 print:py-1.5 text-gray-500">{row.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="no-print">
          <Pagination meta={meta} onPage={setPage} />
        </div>
      </div>

      {/* Area Tanda Tangan Khusus Cetak PDF */}
      <div className="hidden print:grid grid-cols-2 gap-12 pt-10 text-xs text-gray-700">
        <div className="text-center">
          <p>Dibuat oleh,</p>
          <div className="h-16" />
          <p className="font-semibold border-t border-gray-400 inline-block px-8 pt-1">Admin Gudang</p>
        </div>
        <div className="text-center">
          <p>Mengetahui / Disetujui oleh,</p>
          <div className="h-16" />
          <p className="font-semibold border-t border-gray-400 inline-block px-8 pt-1">Manajer / Pemilik</p>
        </div>
      </div>
    </div>
  )
}
