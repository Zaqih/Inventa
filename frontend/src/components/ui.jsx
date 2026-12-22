export function Spinner({ label = 'Memuat data...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500 text-sm w-full">
      <span className="h-6 w-6 animate-spin rounded-full border-3 border-teal-200 border-t-teal-600" />
      <span className="font-bold text-gray-400 tracking-wider text-xs uppercase">{label}</span>
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 shadow-sm">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 font-bold underline text-red-600 hover:text-red-800">
          Coba lagi
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message = 'Belum ada data.' }) {
  return (
    <div className="py-10 text-center text-gray-500">
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null
  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-600">
      <span>
        Halaman {meta.current_page} dari {meta.last_page} ({meta.total} data)
      </span>
      <div className="flex gap-2">
        <button
          disabled={meta.current_page === 1}
          onClick={() => onPage(meta.current_page - 1)}
          className="rounded-full border border-gray-300 px-4 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50 font-semibold"
        >
          Sebelumnya
        </button>
        <button
          disabled={meta.current_page === meta.last_page}
          onClick={() => onPage(meta.current_page + 1)}
          className="rounded-full border border-gray-300 px-4 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50 font-semibold"
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-50 px-6 py-4 bg-teal-50/50">
          <h3 className="font-black text-teal-800 text-lg uppercase tracking-tight">{title}</h3>
          <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-teal-100 hover:text-teal-800 transition" aria-label="Tutup">
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmModal({ title = 'Konfirmasi', message, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-gray-100 overflow-hidden text-center p-6 space-y-4">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
          !
        </div>
        <h3 className="font-black text-gray-900 text-xl tracking-tight">{title}</h3>
        <p className="text-sm text-gray-600">{message}</p>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 rounded-2xl border border-gray-200 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50 transition">
            Batal
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-2xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 transition shadow-lg shadow-rose-600/20">
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">{label}</span>
      {children}
    </label>
  )
}

export const inputClass =
  'w-full rounded-2xl border border-gray-200 px-4 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition'

export function StockBadge({ item }) {
  if (item.stock_current <= 0) {
    return <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-black text-rose-700">HABIS</span>
  }
  if (item.stock_current <= item.stock_min) {
    return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-700">MENIPIS</span>
  }
  return <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-black text-green-700">AMAN</span>
}