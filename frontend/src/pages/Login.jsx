import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../AuthContext'
import { apiError } from '../api'

function InterlockingLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 120 100" className={className} fill="none">
      {/* Diamond shapes – interlocking geometric logo */}
      <g strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Back diamond */}
        <path
          d="M60 8 L88 36 L60 64 L32 36 Z"
          stroke="#0d9488"
          fill="none"
          opacity="0.5"
        />
        {/* Front diamond */}
        <path
          d="M60 36 L88 64 L60 92 L32 64 Z"
          stroke="#0d9488"
          fill="none"
        />
        {/* Interlocking crossover segments – left */}
        <path d="M32 36 L46 50 L32 64" stroke="#0d9488" strokeWidth="4.5" />
        {/* Interlocking crossover segments – right */}
        <path d="M88 36 L74 50 L88 64" stroke="#0d9488" strokeWidth="4.5" />
        {/* Inner cross detail */}
        <path d="M46 50 L60 36 L74 50 L60 64 Z" stroke="#0d9488" strokeWidth="3" opacity="0.65" />
      </g>
    </svg>
  )
}

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(apiError(err))
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f172a] p-4 md:p-8 overflow-hidden">
      {/* Main Card */}
      <div className="login-card-entrance w-full max-w-[920px] flex flex-col md:flex-row rounded-[28px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden min-h-[520px]">

        {/* ===== Panel Kiri – Origami Teal Decoration (Matching Website Theme) ===== */}
        <div className="relative w-full md:w-[42%] overflow-hidden flex-shrink-0 min-h-[200px] md:min-h-full">
          {/* Background base gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#2dd4bf] via-[#0d9488] to-[#042f2e]" />

          {/* Layered origami ribbons */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" fill="none">
            {/* Layer 1 – Deepest / darkest teal */}
            <polygon points="0,0 280,0 120,300 0,180" fill="#042f2e" opacity="0.9" />
            <polygon points="0,180 120,300 0,420" fill="#0f766e" opacity="0.85" />
            {/* Layer 2 – Middle ribbon */}
            <polygon points="0,100 220,100 80,350 0,250" fill="#0d9488" opacity="0.85" />
            <polygon points="0,250 80,350 0,470" fill="#115e59" opacity="0.8" />
            {/* Layer 3 – Front / light ribbon */}
            <polygon points="0,200 180,200 60,400 0,320" fill="#14b8a6" opacity="0.8" />
            <polygon points="0,320 60,400 0,500" fill="#0d9488" opacity="0.75" />
            {/* Topmost accent stripe */}
            <polygon points="0,310 140,310 40,460 0,400" fill="#2dd4bf" opacity="0.65" />
            <polygon points="0,400 40,460 0,530" fill="#5eead4" opacity="0.5" />
          </svg>

          {/* Notch tab floating over the ribbons */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10 hidden md:block">
            {/* Active tab – LOGIN */}
            <div className="bg-white rounded-l-2xl px-6 py-3.5 shadow-lg">
              <span className="text-[13px] font-black tracking-widest text-teal-900">LOGIN</span>
            </div>
          </div>

          {/* Mobile title overlay */}
          <div className="relative z-10 flex items-center justify-center h-full py-10 md:hidden">
            <div className="text-center">
              <InterlockingLogo className="w-16 h-16 mx-auto mb-2 drop-shadow-lg" />
              <h2 className="text-2xl font-black text-yellow-400 tracking-wider drop-shadow-md">INVENTA</h2>
            </div>
          </div>
        </div>

        {/* ===== Panel Kanan – Form Login ===== */}
        <div className="flex-1 flex flex-col justify-center px-8 py-10 md:px-14 md:py-12">
          {/* Logo & Title */}
          <div className="text-center mb-10 hidden md:block">
            <InterlockingLogo className="w-20 h-20 mx-auto mb-3 drop-shadow-sm" />
            <h1 className="text-2xl font-black tracking-[0.2em] text-[#0d9488] uppercase">Login</h1>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-100 p-3.5 text-sm text-red-600 font-medium animate-fade-in">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="space-y-7">
            {/* Email Input */}
            <div className="group">
              <div className="flex items-center gap-3 border-b-2 border-gray-200 pb-2 transition-colors duration-300 focus-within:border-[#0d9488]">
                <Mail className="h-5 w-5 text-gray-400 transition-colors group-focus-within:text-[#0d9488]" strokeWidth={1.8} />
                <input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent py-1.5 text-sm text-gray-700 placeholder-gray-400 outline-none"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="group">
              <div className="flex items-center gap-3 border-b-2 border-gray-200 pb-2 transition-colors duration-300 focus-within:border-[#0d9488]">
                <Lock className="h-5 w-5 text-gray-400 transition-colors group-focus-within:text-[#0d9488]" strokeWidth={1.8} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent py-1.5 text-sm text-gray-700 placeholder-gray-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-[#0d9488] transition-colors"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {/* Action Row */}
            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#0d9488] px-10 py-3 text-sm font-black tracking-widest text-white uppercase shadow-lg shadow-teal-600/30 transition-all duration-300 hover:bg-[#0f766e] hover:shadow-xl hover:shadow-teal-600/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    LOADING
                  </span>
                ) : 'LOGIN'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
