export function RetroCard({ title, children, footer }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {title && (
        <div className="border-b border-gray-50 bg-gray-50 px-4 py-3">
          <h3 className="font-bold text-gray-900 text-sm tracking-wide">{title}</h3>
        </div>
      )}
      <div className="p-4">{children}</div>
      {footer && <div className="border-t border-gray-50 bg-gray-50 p-4 text-xs text-gray-500">{footer}</div>}
    </div>
  )
}

export function RetroBadge({ children, variant = 'default' }) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-rose-100 text-rose-700',
    primary: 'bg-teal-100 text-teal-700',
    accent: 'bg-gold text-gray-900',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}

export function RetroButton({ children, onClick, variant = 'primary', disabled = false }) {
  const variants = {
    primary: 'bg-teal-600 text-white hover:bg-teal-700',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    accent: 'bg-yellow-400 text-gray-900 hover:bg-yellow-500',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full font-bold px-5 py-2 text-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {children}
    </button>
  )
}

export function RetroInput({ label, error, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-gray-600">{label}</label>}
      <input
        {...props}
        className={`rounded-xl border px-4 py-2 text-sm transition focus:outline-none ${
          error ? 'border-rose-400 focus:ring-rose-200' : 'border-gray-200 focus:ring-2 focus:ring-teal-200'
        }`}
      />
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  )
}