
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  FileText,
  CalendarDays,
  Eye,
} from 'lucide-react'

type Invoice = {
  id: string
  invoice_number: string | null
  invoice_date: string
  status: string
  customer_name: string
  total: number
  created_at: string
}

type InvoiceListProps = {
  invoices: Invoice[]
  error?: string | null
}

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  issued: 'Diterbitkan',
  paid: 'Lunas',
  cancelled: 'Dibatalkan',
}

const statusStyles: Record<string, string> = {
  draft: 'bg-amber-50 text-amber-700',
  issued: 'bg-blue-50 text-blue-700',
  paid: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

export default function InvoiceList({
  invoices,
  error,
}: InvoiceListProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const keyword = search.toLowerCase()

      const matchesSearch =
        (invoice.invoice_number ?? '').toLowerCase().includes(keyword) ||
        invoice.customer_name.toLowerCase().includes(keyword)

      const matchesStatus =
        statusFilter === 'all' || invoice.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [invoices, search, statusFilter])

  const counts = {
    all: invoices.length,
    draft: invoices.filter((item) => item.status === 'draft').length,
    issued: invoices.filter((item) => item.status === 'issued').length,
    paid: invoices.filter((item) => item.status === 'paid').length,
    cancelled: invoices.filter((item) => item.status === 'cancelled').length,
  }

  return (
    <div className="space-y-5">

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="rounded-xl border border-[#e3eae5] bg-white p-4">
          <p className="text-xs text-[#7b897f]">Total Invoice</p>
          <p className="mt-2 text-2xl font-bold text-[#17251c]">
            {counts.all}
          </p>
        </div>

        <div className="rounded-xl border border-[#e3eae5] bg-white p-4">
          <p className="text-xs text-[#7b897f]">Draft</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {counts.draft}
          </p>
        </div>

        <div className="rounded-xl border border-[#e3eae5] bg-white p-4">
          <p className="text-xs text-[#7b897f]">Diterbitkan</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {counts.issued}
          </p>
        </div>

        <div className="rounded-xl border border-[#e3eae5] bg-white p-4">
          <p className="text-xs text-[#7b897f]">Lunas</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {counts.paid}
          </p>
        </div>

        <div className="rounded-xl border border-[#e3eae5] bg-white p-4">
          <p className="text-xs text-[#7b897f]">Dibatalkan</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {counts.cancelled}
          </p>
        </div>
      </div>

      {/* Daftar Invoice */}
      <div className="overflow-hidden rounded-xl border border-[#e3eae5] bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-[#edf1ee] p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-[#17251c]">
              Daftar Invoice
            </h2>
            <p className="mt-1 text-xs text-[#7b897f]">
              Seluruh transaksi invoice perusahaan.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa69e]"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari invoice atau customer..."
                className="w-full rounded-lg border border-[#e3eae5] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#16834a] sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-[#e3eae5] px-3 py-2 text-sm outline-none focus:border-[#16834a]"
            >
              <option value="all">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="issued">Diterbitkan</option>
              <option value="paid">Lunas</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
        </div>

        {error ? (
  <div className="p-8 text-center text-sm text-red-600">
    <p>Gagal mengambil data invoice.</p>
    <p className="mt-2 text-xs">{error}</p>
  </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-full bg-[#f0f6f2] p-4">
              <FileText size={28} className="text-[#16834a]" />
            </div>
            <p className="font-semibold text-[#17251c]">
              {invoices.length === 0
                ? 'Belum ada invoice'
                : 'Invoice tidak ditemukan'}
            </p>
            <p className="mt-2 text-sm text-[#7b897f]">
              {invoices.length === 0
                ? 'Invoice yang dibuat nantinya akan tampil di sini.'
                : 'Coba gunakan kata kunci atau filter status lain.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#f8faf9]">
                  <tr className="text-xs font-semibold text-[#7b897f]">
                    <th className="px-5 py-4">Nomor Invoice</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Tanggal</th>
                    <th className="px-5 py-4 text-right">Total</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1ee]">
                  {filteredInvoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="text-sm transition-colors hover:bg-[#fafcfb]"
                    >
                      <td className="px-5 py-4 font-semibold text-[#16834a]">
                        {invoice.invoice_number ?? 'Belum diterbitkan'}
                      </td>

                      <td className="px-5 py-4 font-medium text-[#26352b]">
                        {invoice.customer_name}
                      </td>

                      <td className="px-5 py-4 text-[#647268]">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={14} />
                          {formatDate(invoice.invoice_date)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-[#26352b]">
                        {formatCurrency(Number(invoice.total))}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[invoice.status] ??
                            'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {statusLabels[invoice.status] ?? invoice.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
  <button
    type="button"
    onClick={() => router.push(`/invoices/${invoice.id}`)}
    className="inline-flex items-center gap-1 rounded-lg border border-[#e3eae5] px-3 py-2 text-xs font-medium text-[#16834a] transition-colors hover:bg-[#f0f6f2]"
  >
    <Eye size={14} />
    Detail
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#edf1ee] px-5 py-4 text-xs text-[#7b897f]">
              Menampilkan {filteredInvoices.length} dari {invoices.length} invoice.
            </div>
          </>
        )}
      </div>
    </div>
  )
}
