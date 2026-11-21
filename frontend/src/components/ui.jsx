export function Spinner({ label = 'Memuat data...' }) {
  return (
    <div className="flex items-center gap-3 py-10 text-gray-500 text-sm">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
      {label}
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 font-medium underline">
          Coba lagi
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message = 'Belum ada data.' }) {
  return <div className="py-10 text-center text-sm text-gray-500">{message}</div>
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null
  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm text-gray-600">
      <span>
        Halaman {meta.current_page} dari {meta.last_page} ({meta.total} data)
      </span>
      <div className="flex gap-2">
        <button
          disabled={meta.current_page === 1}
          onClick={() => onPage(meta.current_page - 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40"
        >
          Sebelumnya
        </button>
        <button
          disabled={meta.current_page === meta.last_page}
          onClick={() => onPage(meta.current_page + 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Tutup">
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-gray-700">{label}</span>
      {children}
    </label>
  )
}

export const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200'

export function StockBadge({ item }) {
  if (item.stock_current <= 0) {
    return <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Habis</span>
  }
  if (item.stock_current <= item.stock_min) {
    return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Stok Menipis</span>
  }
  return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Aman</span>
}
