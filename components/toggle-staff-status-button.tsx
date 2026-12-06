
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type ToggleStaffStatusButtonProps = {
  userId: string
  isActive: boolean
}

export default function ToggleStaffStatusButton({
  userId,
  isActive,
}: ToggleStaffStatusButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleToggle() {
    const action = isActive ? 'menonaktifkan' : 'mengaktifkan'

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin ${action} akun Staff ini?`
    )

    if (!confirmed) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          isActive: !isActive,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Gagal mengubah status akun.')
        return
      }

      router.refresh()
    } catch {
      setError('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isActive
            ? 'bg-red-50 text-red-700 hover:bg-red-100'
            : 'bg-green-50 text-green-700 hover:bg-green-100'
        }`}
      >
        {loading
          ? 'Memproses...'
          : isActive
            ? 'Nonaktifkan'
            : 'Aktifkan'}
      </button>

      {error && (
        <p className="max-w-40 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
