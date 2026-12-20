
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type CompanySettings = {
  id: string
  company_name: string
  address: string | null
  phone: string | null
  email: string | null
  website: string | null
  tax_number: string | null
  invoice_prefix: string
  invoice_footer: string | null
  payment_payee_name: string | null
  payment_bank_name: string | null
  payment_account_number: string | null
  payment_instructions: string | null
  default_comments: string | null
  logo_url: string | null
  logo_path: string | null
logo_enabled: boolean
}

export default function CompanySettingsForm({
  settings,
}: {
  settings: CompanySettings
}) {
  const supabase = createClient()

  const [form, setForm] = useState({
  company_name: settings.company_name ?? '',
  address: settings.address ?? '',
  phone: settings.phone ?? '',
  email: settings.email ?? '',
  website: settings.website ?? '',
  tax_number: settings.tax_number ?? '',
  invoice_prefix: settings.invoice_prefix ?? 'INV',
  invoice_footer: settings.invoice_footer ?? '',
  payment_payee_name: settings.payment_payee_name ?? '',
  payment_bank_name: settings.payment_bank_name ?? '',
  payment_account_number: settings.payment_account_number ?? '',
  payment_instructions: settings.payment_instructions ?? '',
  default_comments: settings.default_comments ?? '',
})

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [logoUrl, setLogoUrl] = useState(settings.logo_url ?? '')
  const [logoPath, setLogoPath] = useState(settings.logo_path ?? '')
  const [logoEnabled, setLogoEnabled] = useState(
  settings.logo_enabled ?? true
)
const [uploadingLogo, setUploadingLogo] = useState(false)

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }
async function handleLogoUpload(
  e: React.ChangeEvent<HTMLInputElement>
) {
  const file = e.target.files?.[0]
  e.target.value = ''

  if (!file) return

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  if (!allowedTypes.includes(file.type)) {
    setError('Format logo harus JPG, PNG, atau WebP.')
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    setError('Ukuran logo maksimal 2 MB.')
    return
  }

  setUploadingLogo(true)
  setError('')
  setMessage('')

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('Sesi login tidak ditemukan.')
    }

    const extension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }[file.type]

    const newPath =
      `company/${settings.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('company-logos')
      .upload(newPath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      })

    if (uploadError) {
      throw uploadError
    }

    const { data } = supabase.storage
      .from('company-logos')
      .getPublicUrl(newPath)

    const newUrl = data.publicUrl

    const { error: updateError } = await supabase
      .from('company_settings')
      .update({
        logo_url: newUrl,
        logo_path: newPath,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', settings.id)

    if (updateError) {
      await supabase.storage
        .from('company-logos')
        .remove([newPath])

      throw updateError
    }

    // Hapus logo lama setelah logo baru tersimpan.
    if (logoPath) {
      await supabase.storage
        .from('company-logos')
        .remove([logoPath])
    }

    setLogoUrl(newUrl)
    setLogoPath(newPath)
    setMessage('Logo perusahaan berhasil diperbarui.')
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Gagal mengunggah logo.'
    )
  } finally {
    setUploadingLogo(false)
  }
}
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    setLoading(true)
    setMessage('')
    setError('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Sesi login tidak ditemukan. Silakan login kembali.')
      setLoading(false)
      return
    }

    const { error: updateError } = await supabase
      .from('company_settings')
      .update({
        ...form,
        logo_enabled: logoEnabled,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', settings.id)

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    setMessage('Pengaturan perusahaan berhasil disimpan.')
    setLoading(false)
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-[#dce5de] bg-white px-3 py-2.5 text-sm text-[#26352b] outline-none transition focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10'

  const labelClass =
    'block text-sm font-medium text-[#34443a]'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <section className="rounded-xl border border-[#e3eae5] bg-white p-6">
        <h2 className="font-semibold text-[#17251c]">
          Identitas Perusahaan
        </h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Nama Perusahaan *
            </label>
            <input
              required
              name="company_name"
              value={form.company_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Nomor Telepon
            </label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Website
            </label>
            <input
              name="website"
              value={form.website}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Alamat Perusahaan
            </label>
            <textarea
              name="address"
              rows={3}
              value={form.address}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Nomor Pajak (NPWP)
            </label>
            <input
              name="tax_number"
              value={form.tax_number}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </section>
      <section className="rounded-xl border border-[#e3eae5] bg-white p-6">
  <h2 className="font-semibold text-[#17251c]">
    Logo Perusahaan
  </h2>

  <p className="mt-1 text-sm text-[#7b897f]">
    Logo ini akan digunakan pada invoice cetak.
  </p>

  <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#dce5de] bg-[#f8faf9] p-2">
      {logoUrl ? (
        <div
          role="img"
          aria-label="Pratinjau logo perusahaan"
          className="h-full w-full bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: `url("${logoUrl}")`,
          }}
        />
      ) : (
        <span className="text-center text-xs text-[#7b897f]">
          Belum ada logo
        </span>
      )}
    </div>

    <div className="space-y-3">
      <div>
        <label className={labelClass}>
          Upload Logo Baru
        </label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleLogoUpload}
          disabled={uploadingLogo}
          className="mt-2 block w-full text-sm text-[#647268] file:mr-3 file:rounded-lg file:border-0 file:bg-[#eaf4ed] file:px-4 file:py-2 file:font-medium file:text-[#16834a] hover:file:bg-[#dcefe1] disabled:opacity-50"
        />

        <p className="mt-1 text-xs text-[#7b897f]">
          Format JPG, PNG, atau WebP. Maksimal 2 MB.
        </p>
      </div>

      {uploadingLogo && (
        <p className="text-sm text-[#16834a]">
          Mengunggah logo...
        </p>
      )}

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#34443a]">
        <input
          type="checkbox"
          checked={logoEnabled}
          onChange={(e) => setLogoEnabled(e.target.checked)}
          className="h-4 w-4 accent-[#16834a]"
        />
        Logo Aktif
      </label>

      <p className="text-xs text-[#7b897f]">
        Jika tidak dicentang, logo tidak ditampilkan pada invoice cetak.
        Pengaturan berlaku setelah tombol Simpan Pengaturan ditekan.
      </p>
    </div>
  </div>
</section>
      <section className="rounded-xl border border-[#e3eae5] bg-white p-6">
        <h2 className="font-semibold text-[#17251c]">
          Pengaturan Invoice
        </h2>

        <div className="mt-5 space-y-4">
          <div>
            <label className={labelClass}>
              Prefix Nomor Invoice
            </label>
            <input
              required
              name="invoice_prefix"
              value={form.invoice_prefix}
              onChange={handleChange}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-[#7b897f]">
              Contoh: INV-2026-0001. Perubahan prefix berlaku
              untuk penomoran invoice berikutnya.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Footer Invoice
            </label>
            <textarea
              name="invoice_footer"
              rows={3}
              value={form.invoice_footer}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Catatan Default Invoice
            </label>
            <textarea
              name="default_comments"
              rows={3}
              value={form.default_comments}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#e3eae5] bg-white p-6">
        <h2 className="font-semibold text-[#17251c]">
          Informasi Pembayaran
        </h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Nama Penerima
            </label>
            <input
              name="payment_payee_name"
              value={form.payment_payee_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Nama Bank
            </label>
            <input
              name="payment_bank_name"
              value={form.payment_bank_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Nomor Rekening
            </label>
            <input
              name="payment_account_number"
              value={form.payment_account_number}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Instruksi Pembayaran
            </label>
            <textarea
              name="payment_instructions"
              rows={3}
              value={form.payment_instructions}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#16834a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116b3c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </form>
  )
}
