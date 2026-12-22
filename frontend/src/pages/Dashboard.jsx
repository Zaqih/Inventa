import { useEffect, useState } from 'react'
import api, { apiError } from '../api'
import { ErrorBox, Spinner } from '../components/ui'
import { useAuth } from '../AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState(null)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const load = () => {
    setError('')
    api.get(`/dashboard?year=${selectedYear}`)
      .then(({ data }) => {
        setData(data)
      })
      .catch((err) => setError(apiError(err)))
  }

  useEffect(load, [selectedYear])

  if (error) return <div className="p-8"><ErrorBox message={error} onRetry={load} /></div>
  if (!data) return <Spinner />

  if (user.role === 'staf_pembelian') {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-teal-600 tracking-tight">Selamat datang, {user.name}!</h1>
        <p className="mt-4 text-gray-500">Silakan gunakan menu di sebelah untuk melanjutkan pekerjaan Anda.</p>
      </div>
    )
  }

  const trends = data.monthly_trends || []
  const maxVal = Math.max(...trends.flatMap(t => [t.in, t.out]), 10)

  const width = 800
  const height = 200
  
  const getPoints = (accessor) => trends.map((t, i) => {
    const x = (i / (Math.max(trends.length - 1, 1))) * width
    const y = height - (accessor(t) / maxVal * 150) - 20
    return { x, y, val: accessor(t) }
  })

  const pointsIn = getPoints(t => t.in)
  const pointsOut = getPoints(t => t.out)

  const getCurvePath = (points) => {
    if (points.length === 0) return ''
    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i]
      const p2 = points[i + 1]
      const cp1x = p1.x + (p2.x - p1.x) / 2
      const cp2x = p2.x - (p2.x - p1.x) / 2
      d += ` C ${cp1x} ${p1.y}, ${cp2x} ${p2.y}, ${p2.x} ${p2.y}`
    }
    return d
  }

  const pathInStr = getCurvePath(pointsIn)
  const areaInStr = `${pathInStr} L ${width} ${height} L 0 ${height} Z`
  const pathOutStr = getCurvePath(pointsOut)

  const activeData = activeIndex !== null ? trends[activeIndex] : null
  const activePointIn = activeIndex !== null ? pointsIn[activeIndex] : null

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-500">Ringkasan stok {selectedYear}</p>
        </div>
        <div className="flex gap-3">
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="rounded-full border border-gray-200 px-4 py-2 text-sm font-bold bg-white">
            {(data.available_years || [new Date().getFullYear()]).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Barang', value: data.total_items, color: 'text-gray-900' },
          { label: 'Masuk Hari Ini', value: data.stock_in_today, color: 'text-teal-600' },
          { label: 'Keluar Hari Ini', value: data.stock_out_today, color: 'text-rose-600' },
          { label: 'Stok Kritis', value: data.low_stock_items.length, color: 'text-amber-600' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{card.label}</p>
            <p className={`mt-3 text-3xl font-black ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div 
          className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm relative overflow-hidden"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-black text-gray-900 text-lg uppercase tracking-tight">Stock Movement Trends</h2>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-teal-500 inline-block"></span> Masuk</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> Keluar</span>
            </div>
          </div>
          <div className="h-72 w-full relative pt-6" onMouseLeave={() => setActiveIndex(null)}>
            {activeData && activePointIn && (
              <div 
                className="absolute z-20 -translate-x-1/2 bg-slate-900/95 backdrop-blur-sm text-white px-3.5 py-2.5 rounded-2xl shadow-2xl text-[10px] min-w-[96px] text-center border border-slate-700/80 pointer-events-none animate-tooltip transition-all duration-200"
                style={{ 
                  left: `${(activePointIn.x / width) * 100}%`, 
                  top: '-58px',
                  boxShadow: '0 12px 24px -6px rgba(15, 23, 42, 0.45)'
                }}
              >
                <div className="font-black text-amber-400 uppercase tracking-widest text-[9px] pb-1 border-b border-slate-700/60 mb-1">{activeData.month}</div>
                <div className="flex flex-col gap-0.5 font-bold">
                  <span className="flex items-center justify-between text-teal-400"><span>IN:</span> <span>+{activeData.in}</span></span>
                  <span className="flex items-center justify-between text-blue-400"><span>OUT:</span> <span>-{activeData.out}</span></span>
                </div>
              </div>
            )}
            <svg 
              className="w-full h-full overflow-visible" 
              preserveAspectRatio="none" 
              viewBox={`0 0 ${width} ${height}`}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <defs>
                <linearGradient id="tealGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {[0, 0.33, 0.66, 1].map((p, i) => (
                <line key={i} x1="0" y1={p * 150 + 10} x2={width} y2={p * 150 + 10} stroke="#f1f5f9" strokeWidth="1" />
              ))}
              
              {/* Vertical Guide Line on Hover */}
              {activePointIn && (
                <line 
                  x1={activePointIn.x} 
                  y1={0} 
                  x2={activePointIn.x} 
                  y2={height} 
                  stroke="#94a3b8" 
                  strokeWidth="1.5" 
                  strokeDasharray="4 4" 
                  className="transition-all duration-200 pointer-events-none opacity-50" 
                />
              )}

              {trends.map((t, i) => (
                <rect key={i} x={(i / (Math.max(trends.length - 1, 1))) * width - (width / trends.length / 2)} y="0" width={width / trends.length} height={height} fill="transparent" className="cursor-pointer" onMouseEnter={() => setActiveIndex(i)} />
              ))}
              <path d={areaInStr} fill="url(#tealGradient)" className="animate-area-reveal transition-all duration-300" />
              <path d={pathInStr} fill="none" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" className="animate-draw-line" />
              <path d={pathOutStr} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" className="animate-draw-line" style={{ animationDelay: '0.1s' }} />
              
              {/* Hover Pulse Ripple */}
              {activePointIn && (
                <circle 
                  cx={activePointIn.x} 
                  cy={activePointIn.y} 
                  r="12" 
                  fill="#14b8a6" 
                  className="animate-ping pointer-events-none opacity-40 origin-center" 
                />
              )}

              {pointsIn.map((p, i) => (
                <circle 
                  key={i} 
                  cx={p.x} 
                  cy={p.y} 
                  r={activeIndex === i ? "8" : "5"} 
                  fill="#14b8a6" 
                  stroke="white" 
                  strokeWidth={activeIndex === i ? "3.5" : "3"} 
                  className="transition-all duration-300 ease-out pointer-events-none" 
                />
              ))}
              {pointsOut.map((p, i) => (
                <circle 
                  key={i} 
                  cx={p.x} 
                  cy={p.y} 
                  r={activeIndex === i ? "7" : "4"} 
                  fill="#3b82f6" 
                  stroke="white" 
                  strokeWidth={activeIndex === i ? "2.5" : "2"} 
                  className="transition-all duration-300 ease-out pointer-events-none" 
                />
              ))}
            </svg>
            <div className="w-full flex justify-between text-[11px] font-bold text-gray-400 mt-6 uppercase tracking-wider">
              {trends.map((t, i) => (
                <span 
                  key={t.month} 
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`cursor-pointer px-2.5 py-1 rounded-lg transition-all duration-200 ${
                    activeIndex === i 
                      ? 'bg-teal-50 text-teal-700 font-black scale-110 shadow-sm' 
                      : 'hover:text-gray-600 hover:scale-105'
                  }`}
                >
                  {t.month}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Status Stok Donut */}
        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm flex flex-col justify-between">
          <h2 className="font-black text-gray-900 text-lg uppercase tracking-tight">Status Kesehatan Stok</h2>
          <div className="flex items-center justify-center py-4">
            <div 
              className="relative w-44 h-44 rounded-full flex items-center justify-center shadow-lg animate-donut transition-transform duration-500 hover:scale-105 cursor-pointer"
              style={{ background: `conic-gradient(#14b8a6 ${data.stock_status.safe}%, #f59e0b ${data.stock_status.safe}% ${(data.stock_status.safe + data.stock_status.low)}%, #ef4444 ${(data.stock_status.safe + data.stock_status.low)}%)` }}
            >
              <div className="bg-white w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-md transition-all duration-300 group-hover:scale-95">
                <span className="text-3xl font-black text-gray-900 tracking-tight">{data.total_items}</span>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Item</span>
              </div>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between bg-teal-50/50 p-2.5 rounded-2xl transition-all duration-200 hover:bg-teal-50 hover:translate-x-1"><span className="flex items-center gap-2 font-bold text-gray-700 text-xs"><div className="w-3 h-3 rounded-full bg-teal-500 animate-pulse" /> Aman</span> <span className="font-black text-teal-700">{data.stock_status.safe}%</span></div>
            <div className="flex items-center justify-between bg-amber-50/50 p-2.5 rounded-2xl transition-all duration-200 hover:bg-amber-50 hover:translate-x-1"><span className="flex items-center gap-2 font-bold text-gray-700 text-xs"><div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" /> Menipis</span> <span className="font-black text-amber-700">{data.stock_status.low}%</span></div>
            <div className="flex items-center justify-between bg-rose-50/50 p-2.5 rounded-2xl transition-all duration-200 hover:bg-rose-50 hover:translate-x-1"><span className="flex items-center gap-2 font-bold text-gray-700 text-xs"><div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" /> Habis</span> <span className="font-black text-rose-700">{data.stock_status.out}%</span></div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-50 font-black text-gray-900 text-lg uppercase tracking-tight">Aktivitas Terbaru</div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm">
            <thead className="bg-gray-50/50 text-left text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
              <tr><th className="px-8 py-4">Petugas</th><th className="px-8 py-4">Deskripsi</th><th className="px-8 py-4 text-right">Waktu</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.recent_activity.map(log => (
                <tr key={log.id} className="hover:bg-teal-50/30 transition">
                  <td className="px-8 py-4 font-bold text-gray-800">{log.user?.name || 'Sistem'}</td>
                  <td className="px-8 py-4 text-gray-600 font-medium">{log.description}</td>
                  <td className="px-8 py-4 text-right text-gray-400 text-xs font-semibold">{new Date(log.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}