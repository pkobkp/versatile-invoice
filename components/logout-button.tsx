
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut } from 'lucide-react'

export default function LogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      setError('Gagal keluar. Silakan coba kembali.')
      setLoading(false)
      return
    }

    router.replace('/login')
    router.refresh()
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-[#e3eae5] bg-white px-3 py-2 text-xs font-semibold text-[#647268] transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      >
        <LogOut size={15} />
        {loading ? 'Memproses...' : 'Keluar'}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}
