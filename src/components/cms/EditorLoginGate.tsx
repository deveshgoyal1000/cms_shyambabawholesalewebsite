'use client'

import React, { useState } from 'react'
import { Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react'

interface EditorLoginGateProps {
  onSuccess: (user: string) => void
}

export default function EditorLoginGate({ onSuccess }: EditorLoginGateProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Please enter your username and password.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/editor/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setError(json.error || 'Invalid username or password.')
        return
      }
      onSuccess(json.user || username.trim())
    } catch {
      setError('Network error while signing in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0B0F17] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle royal glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 w-80 h-80 rounded-full bg-[#195799]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-[#C9A84C]/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-[#E5DAC1] overflow-hidden">
        {/* Top Royal Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#195799] via-[#C9A84C] to-[#195799]" />

        <div className="p-6 sm:p-8">
          {/* Brand Logo & Badge */}
          <div className="text-center mb-6">
            <span
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-[28px] sm:text-[32px] font-normal tracking-tight text-[#111111] leading-none block"
            >
              ShyamBaba
            </span>
            <span
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-[11px] font-normal tracking-[0.3em] uppercase text-[#333333] leading-none block mt-1.5"
            >
              Wholesale
            </span>

            <div className="inline-flex items-center gap-1.5 mt-4 px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#E5DAC1] text-[#195799] text-[11.5px] font-semibold tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span>CMS Editor Admin Login</span>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-[13px] font-medium text-center"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="editor-username"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="editor-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  disabled={submitting}
                  className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-sm bg-[#FAF8F5] border border-[#DDD3C3] rounded-xl text-[#121212] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-[#195799] focus:ring-2 focus:ring-[#195799]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="editor-password"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="editor-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  disabled={submitting}
                  className="w-full pl-10 pr-11 py-2.5 sm:py-3 text-sm bg-[#FAF8F5] border border-[#DDD3C3] rounded-xl text-[#121212] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-[#195799] focus:ring-2 focus:ring-[#195799]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-5 rounded-xl bg-[#195799] hover:bg-[#103b6a] active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(25,87,153,0.28)] transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Editor</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Back to live site */}
          <div className="mt-6 pt-5 border-t border-[#F0EAE0] flex items-center justify-between text-xs text-neutral-500">
            <a
              href="https://shyambabawholesalewebsite.vercel.app/"
              className="inline-flex items-center gap-1.5 text-[#195799] hover:underline font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </a>
            <span>Protected Admin Session</span>
          </div>
        </div>
      </div>
    </div>
  )
}
