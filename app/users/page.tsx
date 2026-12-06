
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import {
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  ArrowLeft,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import CreateStaffForm from '@/components/create-staff-form'
import ToggleStaffStatusButton from '@/components/toggle-staff-status-button'

export const instant = false

type Profile = {
  id: string
  full_name: string | null
  role: 'admin' | 'staff'
  is_active: boolean
  created_at: string
}

export default async function UsersPage() {
  await connection()

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single()

  if (
    !currentProfile ||
    currentProfile.role !== 'admin' ||
    !currentProfile.is_active
  ) {
    redirect('/dashboard')
  }

  const { data, error } = await supabase.rpc('get_profiles_for_admin')

  if (error) {
    throw new Error('Gagal mengambil data pengguna.')
  }

  const profiles = (data || []) as Profile[]

  const totalUsers = profiles.length
  const totalAdmins = profiles.filter(
    (profile) => profile.role === 'admin'
  ).length
  const totalStaff = profiles.filter(
    (profile) => profile.role === 'staff'
  ).length
  const activeUsers = profiles.filter(
    (profile) => profile.is_active
  ).length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-gray-500">
            Kelola akun Administrator dan Staff.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Pengguna"
          value={totalUsers}
          icon={<Users className="h-5 w-5" />}
        />

        <StatCard
          title="Administrator"
          value={totalAdmins}
          icon={<ShieldCheck className="h-5 w-5" />}
        />

        <StatCard
          title="Staff"
          value={totalStaff}
          icon={<UserCheck className="h-5 w-5" />}
        />

        <StatCard
          title="Pengguna Aktif"
          value={activeUsers}
          icon={<UserX className="h-5 w-5" />}
        />
      </div>

      <CreateStaffForm />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Daftar Pengguna
          </h2>
          <p className="text-sm text-gray-500">
            Seluruh akun yang terdaftar di aplikasi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-6 py-3 font-medium">Nama</th>
                <th className="px-6 py-3 font-medium">ID Pengguna</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Tanggal Dibuat</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {profiles.map((profile) => (
                <tr key={profile.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {profile.full_name || 'Belum diisi'}
                  </td>

                  <td className="px-6 py-4 text-gray-500">
                    <span className="block max-w-40 truncate">
                      {profile.id}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        profile.role === 'admin'
                          ? 'bg-purple-50 text-purple-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {profile.role === 'admin' ? 'Admin' : 'Staff'}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {new Date(profile.created_at).toLocaleDateString(
                      'id-ID',
                      {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        timeZone: 'Asia/Jakarta',
                      }
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        profile.is_active
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {profile.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
  {profile.role === 'staff' && (
    <ToggleStaffStatusButton
      userId={profile.id}
      isActive={profile.is_active}
    />
  )}

  {profile.role === 'admin' && (
    <span className="text-xs text-gray-400">
      -
    </span>
  )}
</td>
                </tr>
              ))}

              {profiles.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    Belum ada pengguna terdaftar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}
