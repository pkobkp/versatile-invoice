
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type MarkInvoicePaidButtonProps = {
  invoiceId: string
}

export default function MarkInvoicePaidButton({
  invoiceId,
}: MarkInvoicePaidButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleMarkPaid() {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menandai invoice ini sebagai Lunas?'
    )

    if (!confirmed) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      const { error: paidError } = await supabase.rpc(
        'mark_invoice_paid',
        {
          p_invoice_id: invoiceId,
        }
      )

      if (paidError) {
        setError(paidError.message)
        return
      }

      setSuccess('Invoice berhasil ditandai Lunas.')
      router.refresh()
    } catch {
      setError('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleMarkPaid}
        disabled={loading}
        className="inline-flex items-center justify-center rounded-lg bg-[#16834a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126b3c] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Memproses pembayaran...' : 'Tandai Lunas'}
      </button>

      {error && (
        <p className="text-sm text-red-600">
          Gagal memperbarui pembayaran: {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-green-700">
          {success}
        </p>
      )}
    </div>
  )
}
