
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Search,
  Phone,
  Mail,
  MapPin,
  Users,
  Pencil,
  X,
  LoaderCircle,
} from 'lucide-react'

type Customer = {
  id: string
  customer_code: string | null
  name: string
  address: string | null
  phone: string | null
  email: string | null
  notes: string | null
  is_active: boolean
  created_at: string
}

export default function CustomerList({
  customers,
}: {
  customers: Customer[]
}) {
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
const [loading, setLoading] = useState(false)
const [error, setError] = useState('')
const [updatingCustomerId, setUpdatingCustomerId] = useState<string | null>(null)
const [statusError, setStatusError] = useState('')

  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    notes: '',
  })

  function openEdit(customer: Customer) {
    setEditingCustomer(customer)
    setError('')

    setForm({
      name: customer.name,
      address: customer.address || '',
      phone: customer.phone || '',
      email: customer.email || '',
      notes: customer.notes || '',
    })
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!editingCustomer) return

    setLoading(true)
    setError('')

    const supabase = createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      setError('Sesi login tidak ditemukan. Silakan login kembali.')
      setLoading(false)
      return
    }

    const { error: updateError } = await supabase
      .from('customers')
      .update({
        name: form.name.trim(),
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        notes: form.notes.trim() || null,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editingCustomer.id)

    if (updateError) {
      setError(`Gagal memperbarui Customer: ${updateError.message}`)
      setLoading(false)
      return
    }

    setEditingCustomer(null)
    setLoading(false)
    router.refresh()
  }
async function handleToggleStatus(customer: Customer) {
  setUpdatingCustomerId(customer.id)
  setStatusError('')

  const supabase = createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    setStatusError('Sesi login tidak ditemukan. Silakan login kembali.')
    setUpdatingCustomerId(null)
    return
  }

  const { error: updateError } = await supabase
    .from('customers')
    .update({
      is_active: !customer.is_active,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', customer.id)

  if (updateError) {
    setStatusError(`Gagal mengubah status: ${updateError.message}`)
    setUpdatingCustomerId(null)
    return
  }

  setUpdatingCustomerId(null)
  router.refresh()
}
  
  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return customers

    return customers.filter((customer) =>
      [
        customer.name,
        customer.customer_code,
        customer.phone,
        customer.email,
      ].some((value) => value?.toLowerCase().includes(keyword))
    )
  }, [customers, search])

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-[#e3eae5] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e3eae5] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#17251c]">
              Daftar Customer
            </h2>
            <p className="mt-1 text-xs text-[#94a198]">
              Data pelanggan yang tersimpan di database.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[#e3eae5] px-3 py-2 focus-within:border-[#16834a] sm:w-72">
            <Search size={16} className="shrink-0 text-[#94a198]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kode, telepon..."
              className="w-full bg-transparent text-sm text-[#17251c] outline-none placeholder:text-[#aab4ad]"
            />
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5ed] text-[#16834a]">
              <Users size={28} />
            </div>

            <h3 className="mt-5 font-semibold text-[#17251c]">
              {customers.length === 0
                ? 'Belum Ada Customer'
                : 'Customer Tidak Ditemukan'}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#94a198]">
              {customers.length === 0
                ? 'Data Customer yang ditambahkan nantinya akan tampil di halaman ini.'
                : 'Coba gunakan nama, kode, nomor telepon, atau email yang berbeda.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f7faf8] text-xs uppercase text-[#7b897f]">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Kontak</th>
                  <th className="px-5 py-4">Alamat</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                  <th className="px-5 py-4 text-center">Status Akun</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf1ee]">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#f9fbf9]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#17251c]">
                        {customer.name}
                      </p>
                      <p className="mt-1 text-xs text-[#94a198]">
                        {customer.customer_code || 'Tanpa kode'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-2 text-xs text-[#647268]">
                        {customer.phone && (
                          <p className="flex items-center gap-2">
                            <Phone size={13} />
                            {customer.phone}
                          </p>
                        )}

                        {customer.email && (
                          <p className="flex items-center gap-2">
                            <Mail size={13} />
                            {customer.email}
                          </p>
                        )}

                        {!customer.phone && !customer.email && '-'}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex max-w-xs items-start gap-2 text-xs text-[#647268]">
                        {customer.address ? (
                          <>
                            <MapPin size={13} className="mt-0.5 shrink-0" />
                            {customer.address}
                          </>
                        ) : '-'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          customer.is_active
                            ? 'bg-[#e8f5ed] text-[#16834a]'
                            : 'bg-[#f1f3f2] text-[#7b897f]'
                        }`}
                      >
                        {customer.is_active ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => openEdit(customer)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#dce5de] px-3 py-2 text-xs font-semibold text-[#16834a] transition-colors hover:bg-[#e8f5ed]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                    </td>
                    <td className="px-5 py-4 text-center">
  <button
    type="button"
    onClick={() => handleToggleStatus(customer)}
    disabled={updatingCustomerId === customer.id}
    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
      customer.is_active
        ? 'border border-red-200 text-red-600 hover:bg-red-50'
        : 'border border-[#b9dfc7] text-[#16834a] hover:bg-[#e8f5ed]'
    }`}
  >
    {updatingCustomerId === customer.id
      ? 'Memproses...'
      : customer.is_active
        ? 'Nonaktifkan'
        : 'Aktifkan'}
  </button>
</td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
        {statusError && (
  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
    {statusError}
  </p>
)}
      {editingCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e3eae5] p-5">
              <div>
                <h2 className="font-bold text-[#17251c]">
                  Edit Customer
                </h2>
                <p className="mt-1 text-xs text-[#94a198]">
                  {editingCustomer.customer_code}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="rounded-lg p-2 text-[#647268] hover:bg-[#f1f3f2]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#344239]">
                  Nama Customer *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344239]">
                  Alamat
                </label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344239]">
                  Nomor Telepon
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344239]">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344239]">
                  Catatan
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#1683434a]"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#e3eae5] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  disabled={loading}
                  className="rounded-lg border border-[#dce5de] px-4 py-2.5 text-sm font-medium text-[#647268] hover:bg-[#f7faf8]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#16834a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#126c3c] disabled:opacity-50"
                >
                  {loading && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
