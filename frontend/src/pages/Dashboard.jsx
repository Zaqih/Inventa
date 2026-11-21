import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Package } from 'lucide-react'
import api, { apiError } from '../api'
import { ErrorBox, Spinner, StockBadge } from '../components/ui'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = () => {
    setError('')
    api
      .get('/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => setError(apiError(err)))
  }

  useEffect(load, [])

  if (error) return <ErrorBox message={error} onRetry={load} />
  if (!data) return <Spinner />

  const cards = [
    { label: 'Total Barang', value: data.total_items, icon: Package, color: 'text-gray-900' },
    { label: 'Barang Masuk Hari Ini', value: data.stock_in_today, icon: ArrowDownLeft, color: 'text-green-600' },
    { label: 'Barang Keluar Hari Ini', value: data.stock_out_today, icon: ArrowUpRight, color: 'text-red-600' },
    { label: 'Stok Menipis / Habis', value: data.low_stock_items.length, icon: AlertTriangle, color: 'text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{label}</p>
              <Icon className="h-5 w-5 text-gray-400" />
            </div>
            <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-100 bg-white shadow-sm">
          <h2 className="border-b border-gray-100 px-4 py-3 font-semibold text-gray-700">Peringatan Stok Minimum</h2>
          {data.low_stock_items.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">Semua stok dalam kondisi aman.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.low_stock_items.map((item) => (
                <li key={item.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.sku} · stok min {item.stock_min}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-red-600">
                      {item.stock_current} {item.unit}
                    </span>
                    <StockBadge item={item} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-gray-100 bg-white shadow-sm">
          <h2 className="border-b border-gray-100 px-4 py-3 font-semibold text-gray-700">Aktivitas Terakhir</h2>
          {data.recent_activity.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">Belum ada aktivitas.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.recent_activity.map((log) => (
                <li key={log.id} className="px-4 py-3 text-sm">
                  <p className="text-gray-700">{log.description}</p>
                  <p className="text-xs text-gray-400">
                    {log.user?.name} · {new Date(log.created_at).toLocaleString('id-ID')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
