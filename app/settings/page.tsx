
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CompanySettingsForm from '@/components/company-settings-form'

export const instant = false

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: role, error: roleError } =
    await supabase.rpc('current_user_role')

  if (roleError || role !== 'admin') {
    redirect('/dashboard')
  }

  const { data: settings, error } = await supabase
    .from('company_settings')
    .select('*')
    .single()

  if (error || !settings) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Gagal mengambil pengaturan perusahaan:{' '}
        {error?.message ?? 'Data tidak ditemukan'}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm text-[#7b897f]">
          Pengaturan / Perusahaan
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#17251c]">
          Pengaturan Perusahaan
        </h1>
        <p className="mt-1 text-sm text-[#7b897f]">
          Kelola identitas perusahaan dan informasi pembayaran.
        </p>
      </div>

      <CompanySettingsForm settings={settings} />
    </div>
  )
}
