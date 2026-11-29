
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type IssueInvoiceButtonProps = {
  invoiceId: string
}

export default function IssueInvoiceButton({
  invoiceId,
}: IssueInvoiceButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleIssue() {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menerbitkan invoice ini? Nomor invoice akan dibuat secara otomatis dan invoice tidak lagi berstatus Draft.'
    )

    if (!confirmed) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      const { data, error: issueError } = await supabase.rpc(
        'issue_invoice',
        {
          p_invoice_id: invoiceId,
        }
      )

      if (issueError) {
        setError(issueError.message)
        return
      }

      setSuccess(
        `Invoice berhasil diterbitkan dengan nomor ${data}.`
      )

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
        onClick={handleIssue}
        disabled={loading}
        className="inline-flex items-center justify-center rounded-lg bg-[#16834a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126b3c] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Sedang menerbitkan...' : 'Terbitkan Invoice'}
      </button>

      {error && (
        <p className="text-sm text-red-600">
          Gagal menerbitkan invoice: {error}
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
