
export const instant = false

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InvoiceForm from '@/components/invoice-form'

export default async function NewInvoicePage() {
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

  // Mengambil Customer aktif
  const { data: customers, error: customersError } = await supabase
    .from('customers')
    .select('id, customer_code, name, address, phone')
    .eq('is_active', true)
    .order('name', { ascending: true })

  // Mengambil catatan default perusahaan
  const { data: companySettings, error: settingsError } = await supabase
    .from('company_settings')
    .select('default_comments')
    .single()

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[1.5px] text-[#16834a]">
            Transaksi
          </p>

          <h1 className="text-2xl font-bold text-[#17251c]">
            Buat Invoice
          </h1>

          <p className="mt-2 text-sm text-[#7b897f]">
            Buat invoice baru untuk Customer Versatile Packing Supplier.
          </p>
        </div>

        {customersError || settingsError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            Gagal mengambil data Customer atau Pengaturan Perusahaan.
            Silakan muat ulang halaman.
          </div>
        ) : (
          <InvoiceForm
            customers={customers ?? []}
            defaultComments={companySettings?.default_comments ?? ''}
          />
        )}
      </div>
    </main>
  )
}
