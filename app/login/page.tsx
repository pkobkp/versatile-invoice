
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

if (error) {
  console.error('Supabase Login Error:', error)
  setError(error.message)
  setLoading(false)
  return
}

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f8f5] px-5 py-10">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16834a] text-white shadow-lg shadow-green-900/10">
            <LockKeyhole size={26} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#17251c]">
            Versatile Invoice
          </h1>

          <p className="mt-2 text-sm text-[#647268]">
            Versatile Packing Supplier
          </p>
        </div>

        <div className="rounded-2xl border border-[#e3eae5] bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-7">
            <h2 className="text-xl font-bold text-[#17251c]">
              Selamat Datang
            </h2>
            <p className="mt-2 text-sm text-[#647268]">
              Silakan masuk menggunakan akun Anda.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-semibold text-[#34483b]">
                Email
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-[#dce5de] px-3 focus-within:border-[#16834a] focus-within:ring-2 focus-within:ring-green-100">
                <Mail size={17} className="text-[#94a198]" />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full bg-transparent text-sm text-[#17251c] outline-none placeholder:text-[#aab4ac]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-semibold text-[#34483b]">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-[#dce5de] px-3 focus-within:border-[#16834a] focus-within:ring-2 focus-within:ring-green-100">
                <LockKeyhole size={17} className="text-[#94a198]" />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full bg-transparent text-sm text-[#17251c] outline-none placeholder:text-[#aab4ac]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#94a198] hover:text-[#16834a]"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-[#16834a] text-sm font-semibold text-white transition-colors hover:bg-[#126d3d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Memproses...' : 'Masuk ke Aplikasi'}
            </button>

          </form>
        </div>

        <p className="mt-7 text-center text-[11px] text-[#94a198]">
          © 2026 Versatile Packing Supplier. All rights reserved.
        </p>

      </div>
    </main>
  )
}
