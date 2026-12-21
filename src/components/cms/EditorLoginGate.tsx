'use client'

import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { fetchWithRetry, parseApiResponse } from '@/lib/clientUpload'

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
      const res = await fetchWithRetry('/api/editor/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      const json = await parseApiResponse(res)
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
    <div className="min-h-screen w-full bg-white flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-[340px]">
        {/* Clean Brand Header */}
        <div className="text-center mb-8">
          <span
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            className="text-[30px] font-normal tracking-tight text-[#111111] leading-none block"
          >
            ShyamBaba
          </span>
          <span
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            className="text-[11px] font-normal tracking-[0.28em] uppercase text-[#444444] leading-none block mt-1.5"
          >
            Wholesale
          </span>
          <p className="text-[13px] text-neutral-500 mt-3">
            Sign in to CMS Editor
          </p>
        </div>

        {/* Minimalist Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-center"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="editor-username"
              className="block text-[13px] font-medium text-neutral-700 mb-1.5"
            >
              Username
            </label>
            <input
              id="editor-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              disabled={submitting}
              className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:border-[#195799] focus:ring-1 focus:ring-[#195799] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="editor-password"
              className="block text-[13px] font-medium text-neutral-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="editor-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                disabled={submitting}
                className="w-full px-3.5 py-2.5 pr-10 text-base sm:text-sm bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:border-[#195799] focus:ring-1 focus:ring-[#195799] transition-colors"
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
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#195799] hover:bg-[#13457c] active:scale-[0.99] disabled:opacity-60 text-white font-medium text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-7 text-center">
          <a
            href="https://shyambabawholesalewebsite.vercel.app/"
            className="text-xs text-neutral-500 hover:text-[#195799] transition-colors"
          >
            &larr; Back to website
          </a>
        </div>
      </div>
    </div>
  )
}
