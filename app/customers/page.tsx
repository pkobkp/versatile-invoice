import CustomerForm from '@/components/customer-form'
export const instant = false
import CustomerList from '@/components/customer-list'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
} from 'lucide-react'

export default async function CustomersPage() {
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

  // Mengambil data Customer dari Supabase
  const { data: customers } = await supabase
    .from('customers')
    .select(
      'id, customer_code, name, address, phone, email, notes, is_active, created_at'
    )
    .order('name', { ascending: true })

  const activeCount =
    customers?.filter((customer) => customer.is_active).length ?? 0

  const inactiveCount =
    customers?.filter((customer) => !customer.is_active).length ?? 0

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[1.5px] text-[#16834a]">
              Data Master
            </p>

            <h1 className="text-2xl font-bold text-[#17251c]">
              Customer
            </h1>

            <p className="mt-2 text-sm text-[#7b897f]">
              Kelola data pelanggan Versatile Packing Supplier.
            </p>
          </div>

          <CustomerForm />
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e3eae5] bg-white p-5">
            <p className="text-sm text-[#7b897f]">Total Customer</p>
            <p className="mt-2 text-2xl font-bold text-[#17251c]">
              {customers?.length ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-[#e3eae5] bg-white p-5">
            <p className="text-sm text-[#7b897f]">Customer Aktif</p>
            <p className="mt-2 text-2xl font-bold text-[#16834a]">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#e3eae5] bg-white p-5">
            <p className="text-sm text-[#7b897f]">Customer Tidak Aktif</p>
            <p className="mt-2 text-2xl font-bold text-[#647268]">
              {inactiveCount}
            </p>
          </div>
        </div>

        {/* Customer List */}
        <CustomerList customers={customers ?? []} />
      </div>
    </main>
  )
}
