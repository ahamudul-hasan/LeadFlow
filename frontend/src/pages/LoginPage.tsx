import { useState } from 'react'
import { AlertTriangle, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react'

export interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  onUseMockDemo?: () => void
}

export function LoginPage({ onLogin, onUseMockDemo }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid work email address.')
      return
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    setError(null)
    const res = await onLogin(email, password)
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error ?? 'Invalid credentials.')
    }
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <main className="w-full max-w-md rounded-xl border border-[#2a2a2a] bg-[#222222] p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto h-11 w-11 rounded-lg bg-[#e8822a] text-[#1a1a1a] flex items-center justify-center">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-white">Sign in to AI LeadFlow CRM</h1>
          <p className="text-xs text-[#9ca3af]">
            Connected to Flask API &amp; Neon PostgreSQL · Role-based access (Admin &amp; Staff)
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                className="h-4 w-4 text-[#8a8a8a] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nadia.rahman@leadflow.local"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-sm text-white placeholder:text-[#666666] focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="h-4 w-4 text-[#8a8a8a] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (min 6 chars)"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-sm text-white placeholder:text-[#666666] focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#f87171]/30 bg-[#f87171]/10 px-3 py-2 text-xs text-[#f87171] flex items-start gap-2"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-lg bg-[#e8822a] text-sm font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 disabled:opacity-60 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-[#2a2a2a] pt-4 space-y-2.5">
          <p className="text-[11px] font-medium text-[#9ca3af] flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#e8822a]" aria-hidden="true" />
            Quick fill seeded dev accounts:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('tariqul.admin@leadflow.local')
                setPassword('AdminPass123!')
                setError(null)
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              Fill Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('nadia.rahman@leadflow.local')
                setPassword('StaffPass123!')
                setError(null)
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              Fill Staff
            </button>
          </div>
          {onUseMockDemo && (
            <button
              type="button"
              onClick={onUseMockDemo}
              className="w-full py-1.5 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] text-xs font-medium text-[#9ca3af] hover:text-white transition-colors duration-200"
            >
              Offline Mock Preview (no Flask server needed)
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
