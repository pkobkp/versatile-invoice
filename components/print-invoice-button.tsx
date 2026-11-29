
'use client'

import { Printer } from 'lucide-react'

export default function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center justify-center gap-2 rounded-lg bg-[#16834a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116638]"
    >
      <Printer size={17} />
      Cetak / Download PDF
    </button>
  )
}
