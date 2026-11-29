
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type CancelInvoiceButtonProps = {
  invoiceId: string
}

export default function CancelInvoiceButton({
  invoiceId,
}: CancelInvoiceButtonProps) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleCancel() {
    if (!reason.trim()) {
      setError('Alasan pembatalan wajib diisi.')
      return
    }

    const confirmed = window.confirm(
      'Apakah Anda yakin ingin membatalkan invoice ini? Tindakan ini tidak dapat dibatalkan.'
    )

    if (!confirmed) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      const { error: cancelError } = await supabase.rpc(
        'cancel_invoice',
        {
          p_invoice_id: invoiceId,
          p_reason: reason.trim(),
        }
      )

      if (cancelError) {
        setError(cancelError.message)
        return
      }

      setSuccess('Invoice berhasil dibatalkan.')
      router.refresh()
    } catch {
      setError('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
      <div>
        <h3 className="text-sm font-semibold text-red-800">
          Pembatalan Invoice
        </h3>
        <p className="mt-1 text-xs text-red-700">
          Pembatalan hanya dapat dilakukan oleh Admin.
          Invoice yang dibatalkan tidak dapat diproses kembali.
        </p>
      </div>

      <div>
        <label
          htmlFor="cancellation-reason"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Alasan Pembatalan *
        </label>

        <textarea
          id="cancellation-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          disabled={loading}
          placeholder="Masukkan alasan pembatalan invoice..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500 disabled:opacity-60"
        />
      </div>

      <button
        type="button"
        onClick={handleCancel}
        disabled={loading}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Sedang membatalkan...' : 'Batalkan Invoice'}
      </button>

      {error && (
        <p className="text-sm text-red-700">
          {error}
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
