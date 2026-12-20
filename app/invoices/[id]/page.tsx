
import IssueInvoiceButton from '@/components/issue-invoice-button'
import MarkInvoicePaidButton from '@/components/mark-invoice-paid-button'
import CancelInvoiceButton from '@/components/cancel-invoice-button'
import PrintInvoiceButton from '@/components/print-invoice-button'
import InvoicePrintLayout from '@/components/invoice-print-layout'
import { connection } from 'next/server'

import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const instant = false

type PageProps = {
  params: Promise<{ id: string }>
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
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 4,
  }).format(value)
}

export default async function InvoiceDetailPage({
  params,
}: PageProps) {
   await connection()
  const { id } = await params
  const supabase = await createClient()

  // Periksa autentikasi
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Periksa role pengguna
  const { data: role, error: roleError } =
    await supabase.rpc('current_user_role')

  if (roleError || !['admin', 'staff'].includes(role)) {
    redirect('/dashboard')
  }

  // Ambil data invoice
  const { data: invoice, error: invoiceError } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', id)
    .single()

  if (invoiceError) {
    if (invoiceError.code === 'PGRST116') {
      notFound()
    }

    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Gagal mengambil data invoice: {invoiceError.message}
      </div>
    )
  }

  // Ambil detail barang
  const { data: items, error: itemsError } = await supabase
    .from('invoice_items')
    .select('*')
    .eq('invoice_id', id)
    .order('line_number', { ascending: true })

  if (itemsError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Gagal mengambil detail barang: {itemsError.message}
      </div>
    )
  }
  
    // Ambil pengaturan logo perusahaan (hanya membaca data)
  const { data: companySettings } = await supabase
    .from('company_settings')
    .select('logo_url, logo_enabled')
    .limit(1)
    .maybeSingle()
  const subtotal = Number(invoice.subtotal)
  const taxAmount = Number(invoice.tax_amount)
  const shipping = Number(invoice.shipping_amount)
  const dp = Number(invoice.other_dp_amount)
  const total = Number(invoice.total)
  const balance = total - dp

  return (
    <div className="print-invoice mx-auto max-w-5xl space-y-6">

      {/* Layout khusus cetak invoice */}
      <div className="invoice-print-only">
        <InvoicePrintLayout
          invoice={invoice}
          items={items}
          logoUrl={companySettings?.logo_url ?? null}
          logoEnabled={companySettings?.logo_enabled ?? false}
        />
      </div>

      {/* Tampilan detail invoice di layar */}
      <div className="invoice-screen-only space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-[#7b897f]">
              Transaksi / Invoice / Detail
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#17251c]">
              Detail Invoice
            </h1>

            <p className="mt-1 text-sm text-[#7b897f]">
              Informasi lengkap transaksi invoice.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <Link
              href="/invoices"
              className="inline-flex items-center justify-center rounded-lg border border-[#e3eae5] px-4 py-2 text-sm font-medium text-[#26352b] transition-colors hover:bg-[#f8faf9]"
            >
              Kembali ke Daftar Invoice
            </Link>

            <PrintInvoiceButton />
          </div>
        </div>

        {/* Identitas Invoice */}
        <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-[#7b897f]">
                Nomor Invoice
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#16834a]">
                {invoice.invoice_number ?? 'Belum diterbitkan'}
              </h2>

              <p className="mt-2 text-sm text-[#647268]">
                Tanggal: {formatDate(invoice.invoice_date)}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <span
                className={`inline-flex w-fit rounded-full px-4 py-2 text-xs font-semibold ${
                  statusStyles[invoice.status] ??
                  'bg-gray-100 text-gray-600'
                }`}
              >
                {statusLabels[invoice.status] ?? invoice.status}
              </span>

              <div className="no-print flex flex-col items-start gap-3">
                {invoice.status === 'draft' && (
                  <IssueInvoiceButton invoiceId={invoice.id} />
                )}

                {invoice.status === 'issued' && (
                  <MarkInvoicePaidButton invoiceId={invoice.id} />
                )}

                {['issued', 'paid'].includes(invoice.status) &&
                  role === 'admin' && (
                    <CancelInvoiceButton invoiceId={invoice.id} />
                  )}
              </div>
            </div>
          </div>
        </div>

        {/* Riwayat Pembatalan */}
        {invoice.status === 'cancelled' && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h3 className="font-semibold text-red-800">
              Riwayat Pembatalan Invoice
            </h3>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-red-600">
                  Tanggal Pembatalan
                </p>

                <p className="mt-1 font-medium text-red-900">
                  {invoice.cancelled_at
                    ? new Intl.DateTimeFormat('id-ID', {
                        dateStyle: 'long',
                        timeStyle: 'short',
                        timeZone: 'Asia/Jakarta',
                      }).format(new Date(invoice.cancelled_at))
                    : '-'}
                </p>
              </div>

              <div>
                <p className="text-red-600">
                  Alasan Pembatalan
                </p>

                <p className="mt-1 font-medium text-red-900">
                  {invoice.cancellation_reason || '-'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Informasi Perusahaan dan Customer */}
        <div className="grid gap-5 md:grid-cols-2">

          {/* Informasi Perusahaan */}
          <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
            <h3 className="mb-4 font-semibold text-[#17251c]">
              Informasi Perusahaan
            </h3>

            <p className="font-semibold text-[#26352b]">
              {invoice.company_name}
            </p>

            <p className="mt-2 whitespace-pre-line text-sm text-[#647268]">
              {invoice.company_address || '-'}
            </p>

            <p className="mt-2 text-sm text-[#647268]">
              {invoice.company_phone || '-'}
            </p>
          </div>

          {/* Informasi Customer */}
          <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
            <h3 className="mb-4 font-semibold text-[#17251c]">
              Informasi Customer
            </h3>

            <p className="font-semibold text-[#26352b]">
              {invoice.customer_name}
            </p>

            <p className="mt-2 whitespace-pre-line text-sm text-[#647268]">
              {invoice.customer_address || '-'}
            </p>

            <p className="mt-2 text-sm text-[#647268]">
              {invoice.customer_phone || '-'}
            </p>
          </div>
        </div>

        {/* Detail Barang */}
        <div className="overflow-hidden rounded-xl border border-[#e3eae5] bg-white">
          <div className="border-b border-[#edf1ee] p-5">
            <h3 className="font-semibold text-[#17251c]">
              Detail Barang
            </h3>

            <p className="mt-1 text-xs text-[#7b897f]">
              {items.length} barang dalam invoice ini.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-[#f8faf9]">
                <tr className="text-xs font-semibold text-[#7b897f]">
                  <th className="px-5 py-4">No.</th>
                  <th className="px-5 py-4">Deskripsi Barang</th>
                  <th className="px-5 py-4">Satuan</th>
                  <th className="px-5 py-4 text-right">Kuantitas</th>
                  <th className="px-5 py-4 text-right">Harga Satuan</th>
                  <th className="px-5 py-4 text-right">Jumlah Harga</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf1ee]">
                {items.map((item) => (
                  <tr key={item.id} className="text-sm">
                    <td className="px-5 py-4 text-[#647268]">
                      {item.line_number}
                    </td>

                    <td className="px-5 py-4 font-medium text-[#26352b]">
                      {item.description}
                    </td>

                    <td className="px-5 py-4 text-[#647268]">
                      {item.unit || '-'}
                    </td>

                    <td className="px-5 py-4 text-right text-[#647268]">
                      {formatNumber(Number(item.quantity))}
                    </td>

                    <td className="px-5 py-4 text-right text-[#647268]">
                      {formatCurrency(Number(item.unit_price))}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold text-[#26352b]">
                      {formatCurrency(Number(item.line_amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Catatan dan Pembayaran */}
        <div className="grid gap-5 md:grid-cols-2">

          {/* Catatan dan Informasi Pembayaran */}
          <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
            <h3 className="font-semibold text-[#17251c]">
              Catatan
            </h3>

            <p className="mt-3 whitespace-pre-line text-sm text-[#647268]">
              {invoice.other_comments || 'Tidak ada catatan.'}
            </p>

            {(invoice.payment_payee_name ||
              invoice.payment_bank_name ||
              invoice.payment_account_number ||
              invoice.payment_instructions) && (
              <div className="mt-6 border-t border-[#edf1ee] pt-5">
                <h3 className="font-semibold text-[#17251c]">
                  Informasi Pembayaran
                </h3>

                <div className="mt-3 space-y-2 text-sm text-[#647268]">
                  {invoice.payment_payee_name && (
                    <p>
                      Nama penerima: {invoice.payment_payee_name}
                    </p>
                  )}

                  {invoice.payment_bank_name && (
                    <p>
                      Bank: {invoice.payment_bank_name}
                    </p>
                  )}

                  {invoice.payment_account_number && (
                    <p>
                      Nomor rekening: {invoice.payment_account_number}
                    </p>
                  )}

                  {invoice.payment_instructions && (
                    <p className="whitespace-pre-line">
                      {invoice.payment_instructions}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Ringkasan Pembayaran */}
          <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
            <h3 className="font-semibold text-[#17251c]">
              Ringkasan Pembayaran
            </h3>

            <div className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#647268]">
                  Subtotal Barang
                </span>

                <span className="font-medium text-[#26352b]">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[#647268]">
                  Pajak ({formatNumber(Number(invoice.tax_rate))}%)
                </span>

                <span className="font-medium text-[#26352b]">
                  {formatCurrency(taxAmount)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[#647268]">
                  Ongkos Kirim
                </span>

                <span className="font-medium text-[#26352b]">
                  {formatCurrency(shipping)}
                </span>
              </div>

              <div className="border-t border-[#edf1ee] pt-4">
                <div className="flex justify-between gap-4">
                  <span className="font-semibold text-[#17251c]">
                    Total Invoice
                  </span>

                  <span className="text-lg font-bold text-[#16834a]">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[#647268]">
                  Down Payment (DP)
                </span>

                <span className="font-medium text-[#26352b]">
                  {formatCurrency(dp)}
                </span>
              </div>

              <div className="flex justify-between gap-4 rounded-lg bg-[#f0f6f2] p-4">
                <span className="font-semibold text-[#17251c]">
                  Sisa Pembayaran
                </span>

                <span className="font-bold text-[#16834a]">
                  {formatCurrency(balance)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Invoice */}
        {invoice.company_invoice_footer && (
          <div className="rounded-xl border border-[#e3eae5] bg-white p-6">
            <p className="whitespace-pre-line text-center text-sm text-[#647268]">
              {invoice.company_invoice_footer}
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
