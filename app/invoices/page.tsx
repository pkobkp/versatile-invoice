
export const instant = false
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InvoiceList from '@/components/invoice-list'

export default async function InvoicesPage() {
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

  // Memeriksa hak akses
  const { data: role, error: roleError } = await supabase.rpc(
    'current_user_role'
  )

  if (roleError || (role !== 'admin' && role !== 'staff')) {
    redirect('/login')
  }

  // Mengambil data invoice dari Supabase
  const { data: invoices, error: invoicesError } = await supabase
    .from('invoices')
    .select(
      'id, invoice_number, invoice_date, status, customer_name, total, created_at'
    )
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[1.5px] text-[#16834a]">
            Transaksi
          </p>

          <h1 className="text-2xl font-bold text-[#17251c]">
            Invoice
          </h1>

          <p className="mt-2 text-sm text-[#7b897f]">
            Kelola dan pantau seluruh invoice Versatile Packing Supplier.
          </p>
        </div>

        {/* Invoice List */}
        <InvoiceList
          invoices={invoices ?? []}
          error={invoicesError?.message ?? null}
        />

      </div>
    </main>
  )
}
