
export const instant = false

import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/components/logout-button'
import {
  FileText,
  CircleCheck,
  Clock3,
  FileEdit,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Users,
} from 'lucide-react'

function StatusBadge({ status }: { status: string }) {
  const statusLabels: Record<string, string> = {
    paid: 'Lunas',
    issued: 'Belum Dibayar',
    draft: 'Draft',
    cancelled: 'Dibatalkan',
  }

  const styles: Record<string, string> = {
    paid: 'bg-green-50 text-green-700',
    issued: 'bg-amber-50 text-amber-700',
    draft: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-50 text-red-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
        styles[status] ?? 'bg-gray-100 text-gray-600'
      }`}
    >
      {statusLabels[status] ?? status}
    </span>
  )
}

function formatDate(date: string | null) {
  if (!date) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

export default async function DashboardPage() {
   await connection()
  const supabase = await createClient()

  // Memeriksa sesi pengguna
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Memeriksa role pengguna
  const { data: role, error: roleError } = await supabase.rpc(
    'current_user_role'
  )

  if (roleError || (role !== 'admin' && role !== 'staff')) {
    redirect('/login')
  }

  // Mengambil seluruh status invoice untuk menghitung statistik
  const { data: invoiceStatuses, error: statisticsError } = await supabase
    .from('invoices')
    .select('id, status')

  // Mengambil lima invoice terbaru
  const { data: recentInvoices, error: recentInvoicesError } =
    await supabase
      .from('invoices')
      .select(
        'id, invoice_number, invoice_date, status, customer_name, total, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(5)

  // Menghitung jumlah invoice berdasarkan status
  const statusCounts = (invoiceStatuses ?? []).reduce(
    (counts: Record<string, number>, invoice) => {
      counts[invoice.status] = (counts[invoice.status] ?? 0) + 1
      return counts
    },
    {}
  )

  const totalInvoices = invoiceStatuses?.length ?? 0
  const paidInvoices = statusCounts.paid ?? 0
  const unpaidInvoices = statusCounts.issued ?? 0
  const draftInvoices = statusCounts.draft ?? 0
  const cancelledInvoices = statusCounts.cancelled ?? 0

  // Persentase pembayaran tidak memasukkan invoice yang dibatalkan
  const activeInvoices =
    paidInvoices + unpaidInvoices + draftInvoices

  const paidPercentage =
    activeInvoices > 0
      ? Math.round((paidInvoices / activeInvoices) * 100)
      : 0

  const statistics = [
    {
      title: 'Total Invoice',
      value: totalInvoices,
      description: 'Seluruh invoice',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Invoice Lunas',
      value: paidInvoices,
      description: 'Sudah dibayar',
      icon: CircleCheck,
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'Belum Dibayar',
      value: unpaidInvoices,
      description: 'Menunggu pembayaran',
      icon: Clock3,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Draft Invoice',
      value: draftInvoices,
      description: 'Belum diterbitkan',
      icon: FileEdit,
      color: 'bg-purple-50 text-purple-600',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-8 md:px-0">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <p className="text-[11px] font-bold tracking-[1.5px] text-[#16834a]">
              VERSATILE PACKING SUPPLIER
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#17251c] md:text-3xl">
            Ringkasan Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#647268]">
            Pantau aktivitas dan status invoice penjualan Anda.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#d7ecdf] bg-white px-3 py-2 text-xs font-medium text-[#16834a]">
            <CalendarDays size={15} />
            Data Database
          </div>

          <LogoutButton />
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#17251c]">
            Ringkasan Invoice
          </h2>
          <p className="mt-1 text-xs text-[#94a198]">
            Gambaran jumlah invoice berdasarkan status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-xl border border-[#e3eae5] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#647268]">
                    {item.title}
                  </p>

                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={20} />
                  </div>
                </div>

                <h3 className="mt-4 text-3xl font-bold tracking-tight text-[#17251c]">
                  {item.value}
                </h3>

                <p className="mt-1 text-[11px] text-[#94a198]">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>

        {statisticsError && (
          <p className="mt-3 text-xs text-red-600">
            Gagal mengambil statistik invoice: {statisticsError.message}
          </p>
        )}
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Recent Invoices */}
        <div className="overflow-hidden rounded-xl border border-[#e3eae5] bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#e3eae5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#17251c]">
                Invoice Terbaru
              </h2>
              <p className="mt-1 text-[11px] text-[#94a198]">
                Daftar aktivitas invoice terakhir.
              </p>
            </div>

            <FileText size={20} className="text-[#16834a]" />
          </div>

          {recentInvoicesError ? (
            <div className="px-5 py-8 text-center text-xs text-red-600">
              Gagal mengambil data invoice: {recentInvoicesError.message}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead className="bg-[#f7f9f8]">
                  <tr className="text-[10px] font-semibold uppercase tracking-wider text-[#94a198]">
                    <th className="px-5 py-3">Nomor Invoice</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#e3eae5]">
                  {recentInvoices && recentInvoices.length > 0 ? (
                    recentInvoices.map((invoice) => (
                      <tr
                        key={invoice.id}
                        className="transition-colors hover:bg-[#f7f9f8]"
                      >
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-[#16834a]">
                          <Link
                            href={`/invoices/${invoice.id}`}
                            className="hover:underline"
                          >
                            {invoice.invoice_number ?? '-'}
                          </Link>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-[#17251c]">
                          {invoice.customer_name ?? '-'}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-[#647268]">
                          {formatDate(invoice.invoice_date)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <StatusBadge status={invoice.status} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-xs text-[#94a198]"
                      >
                        Belum ada data invoice.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#e3eae5] px-5 py-3">
            <p className="text-[11px] text-[#94a198]">
              Menampilkan maksimal 5 invoice terbaru.
            </p>

            <Link
              href="/invoices"
              className="flex items-center gap-1 text-[11px] font-semibold text-[#16834a] hover:underline"
            >
              Lihat semua
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Quick Information */}
        <div className="space-y-5">

          {/* Payment Overview */}
          <div className="rounded-xl border border-[#e3eae5] bg-white p-5">
            <h2 className="text-sm font-bold text-[#17251c]">
              Status Pembayaran
            </h2>

            <p className="mt-1 text-[11px] text-[#94a198]">
              Distribusi invoice berdasarkan status.
            </p>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs">
                <span className="font-medium text-[#647268]">
                  Invoice lunas
                </span>
                <span className="font-bold text-[#16834a]">
                  {paidPercentage}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#e8f5ed]">
                <div
                  className="h-full rounded-full bg-[#16834a] transition-all"
                  style={{ width: `${paidPercentage}%` }}
                />
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-[#16834a]" />
                  Lunas
                </span>
                <span className="font-semibold text-[#17251c]">
                  {paidInvoices}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Belum Dibayar
                </span>
                <span className="font-semibold text-[#17251c]">
                  {unpaidInvoices}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-gray-400" />
                  Draft
                </span>
                <span className="font-semibold text-[#17251c]">
                  {draftInvoices}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Dibatalkan
                </span>
                <span className="font-semibold text-[#17251c]">
                  {cancelledInvoices}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <Link
            href="/customers"
            className="block rounded-xl border border-[#d7ecdf] bg-[#e8f5ed] p-5 transition-colors hover:bg-[#def0e5]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#16834a]">
                <Users size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#17251c]">
                  Data Customer
                </h3>
                <p className="text-[11px] text-[#647268]">
                  Kelola data pelanggan.
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#647268]">
              Lihat dan kelola daftar customer yang digunakan sebagai
              referensi saat membuat invoice penjualan.
            </p>

            <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-[#16834a]">
              <span>Buka data customer</span>
              <ArrowRight size={14} />
            </div>
          </Link>
        </div>
      </section>

      {/* Footer Note */}
      <section className="flex items-start gap-3 rounded-xl border border-[#e3eae5] bg-white p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f5ed] text-[#16834a]">
          <ArrowUpRight size={18} />
        </div>

        <div>
          <h3 className="text-xs font-bold text-[#17251c]">
            Informasi Dashboard
          </h3>

          <p className="mt-1 text-[11px] leading-5 text-[#647268]">
            Ringkasan dan daftar invoice ditampilkan berdasarkan data
            transaksi yang tersimpan di database Versatile Invoice.
          </p>
        </div>
      </section>
    </div>
  )
}
