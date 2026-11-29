export const instant = false
import { redirect } from 'next/navigation'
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
} from "lucide-react";

const statistics = [
  {
    title: "Total Invoice",
    value: "128",
    description: "Seluruh invoice",
    icon: FileText,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Invoice Lunas",
    value: "96",
    description: "Sudah dibayar",
    icon: CircleCheck,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Belum Dibayar",
    value: "24",
    description: "Menunggu pembayaran",
    icon: Clock3,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Draft Invoice",
    value: "8",
    description: "Belum diterbitkan",
    icon: FileEdit,
    color: "bg-purple-50 text-purple-600",
  },
];

const recentInvoices = [
  {
    number: "INV-2026-001",
    customer: "PT Maju Bersama",
    date: "28 Nov 2026",
    status: "Lunas",
  },
  {
    number: "INV-2026-002",
    customer: "CV Sumber Makmur",
    date: "27 Nov 2026",
    status: "Belum Dibayar",
  },
  {
    number: "INV-2026-003",
    customer: "PT Karya Abadi",
    date: "26 Nov 2026",
    status: "Lunas",
  },
  {
    number: "INV-2026-004",
    customer: "UD Berkah Jaya",
    date: "25 Nov 2026",
    status: "Draft",
  },
  {
    number: "INV-2026-005",
    customer: "PT Sentosa Packaging",
    date: "24 Nov 2026",
    status: "Belum Dibayar",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Lunas: "bg-green-50 text-green-700",
    "Belum Dibayar": "bg-amber-50 text-amber-700",
    Draft: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
        styles[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient()

  // Periksa sesi pengguna
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Periksa role dan status aktif pengguna
  const { data: role, error: roleError } =
    await supabase.rpc('current_user_role')

  if (roleError || (role !== 'admin' && role !== 'staff')) {
    redirect('/login')
  }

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
    Data Contoh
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
            const Icon = item.icon;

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
            );
          })}
        </div>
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
                {recentInvoices.map((invoice) => (
                  <tr
                    key={invoice.number}
                    className="transition-colors hover:bg-[#f7f9f8]"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-[#16834a]">
                      {invoice.number}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-[#17251c]">
                      {invoice.customer}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[#647268]">
                      {invoice.date}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={invoice.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#e3eae5] px-5 py-3">
            <p className="text-[11px] text-[#94a198]">
              Menampilkan 5 data invoice contoh.
            </p>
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
                  75%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#e8f5ed]">
                <div className="h-full w-3/4 rounded-full bg-[#16834a]" />
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-[#16834a]" />
                  Lunas
                </span>
                <span className="font-semibold text-[#17251c]">96</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Belum Dibayar
                </span>
                <span className="font-semibold text-[#17251c]">24</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#647268]">
                  <span className="h-2 w-2 rounded-full bg-gray-400" />
                  Draft
                </span>
                <span className="font-semibold text-[#17251c]">8</span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="rounded-xl border border-[#d7ecdf] bg-[#e8f5ed] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#16834a]">
                <Users size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#17251c]">
                  Data Customer
                </h3>
                <p className="text-[11px] text-[#647268]">
                  Modul data pelanggan.
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#647268]">
              Data customer akan menjadi referensi saat membuat invoice penjualan.
            </p>

            <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-[#16834a]">
              <span>Modul dalam pengembangan</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>
      </section>

      {/* Footer Note */}
      <section className="flex items-start gap-3 rounded-xl border border-[#e3eae5] bg-white p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f5ed] text-[#16834a]">
          <ArrowUpRight size={18} />
        </div>

        <div>
          <h3 className="text-xs font-bold text-[#17251c]">
            Pengembangan Versatile Invoice
          </h3>

          <p className="mt-1 text-[11px] leading-5 text-[#647268]">
            Dashboard saat ini menggunakan data simulasi.
            Data transaksi sebenarnya akan ditampilkan setelah
            integrasi database dan fitur invoice selesai.
          </p>
        </div>
      </section>
    </div>
  );
}
