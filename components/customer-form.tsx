
'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { UserPlus, X, LoaderCircle } from 'lucide-react'

export default function CustomerForm() {
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    notes: '',
  })

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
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

    const { error: insertError } = await supabase
      .from('customers')
      .insert({
        name: form.name.trim(),
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        notes: form.notes.trim() || null,
        created_by: user.id,
        updated_by: user.id,
      })

    if (insertError) {
      setError(`Gagal menyimpan Customer: ${insertError.message}`)
      setLoading(false)
      return
    }

    setForm({
      name: '',
      address: '',
      phone: '',
      email: '',
      notes: '',
    })

    setIsOpen(false)
    setLoading(false)
    router.refresh()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError('')
          setIsOpen(true)
        }}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16834a] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#126c3c]"
      >
        <UserPlus size={17} />
        Tambah Customer
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#e3eae5] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#17251c]">
                  Tambah Customer
                </h2>
                <p className="mt-1 text-xs text-[#94a198]">
                  Masukkan informasi pelanggan baru.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={loading}
                aria-label="Tutup form"
                className="rounded-lg p-2 text-[#647268] hover:bg-[#f1f5f2]"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 p-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34443a]">
                  Nama Customer <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={200}
                  placeholder="Masukkan nama Customer"
                  className="w-full rounded-lg border border-[#dfe7e1] px-3 py-3 text-sm text-[#17251c] outline-none focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34443a]">
                  Alamat
                </label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Alamat Customer"
                  className="w-full rounded-lg border border-[#dfe7e1] px-3 py-3 text-sm text-[#17251c] outline-none focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34443a]">
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-lg border border-[#dfe7e1] px-3 py-3 text-sm text-[#17251c] outline-none focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34443a]">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@contoh.com"
                  className="w-full rounded-lg border border-[#dfe7e1] px-3 py-3 text-sm text-[#17251c] outline-none focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34443a]">
                  Catatan
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Catatan tambahan (opsional)"
                  className="w-full rounded-lg border border-[#dfe7e1] px-3 py-3 text-sm text-[#17251c] outline-none focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-[#e3eae5] pt-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="rounded-lg border border-[#dfe7e1] px-4 py-2.5 text-sm font-semibold text-[#647268] hover:bg-[#f7faf8] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#16834a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#126c3c] disabled:opacity-50"
                >
                  {loading && <LoaderCircle size={16} className="animate-spin" />}
                  {loading ? 'Menyimpan...' : 'Simpan Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
