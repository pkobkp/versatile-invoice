
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'



export async function POST(request: Request) {
  try {
    // Memeriksa sesi pengguna yang sedang login.
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      )
    }

    // Memastikan pemanggil adalah Admin aktif.
    const { data: profile, error: profileError } =
      await supabase
        .from('profiles')
        .select('role, is_active')
        .eq('id', user.id)
        .maybeSingle()

    if (
      profileError ||
      !profile ||
      profile.role !== 'admin' ||
      profile.is_active !== true
    ) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses.' },
        { status: 403 }
      )
    }

    // Membaca data formulir.
    const body = await request.json()

    const fullName =
      typeof body.fullName === 'string'
        ? body.fullName.trim()
        : ''

    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : ''

    const password =
      typeof body.password === 'string'
        ? body.password
        : ''

    // Validasi input.
    if (fullName.length < 2 || fullName.length > 100) {
      return NextResponse.json(
        { error: 'Nama lengkap harus 2–100 karakter.' },
        { status: 400 }
      )
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: 'Format email tidak valid.' },
        { status: 400 }
      )
    }

    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { error: 'Password harus 8–72 karakter.' },
        { status: 400 }
      )
    }

    // Membuat koneksi administratif khusus server.
    const adminClient = createAdminClient()

    // Membuat akun Supabase Auth.
    const {
      data: authData,
      error: createUserError,
    } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    })

    if (createUserError || !authData.user) {
      return NextResponse.json(
        {
          error:
            createUserError?.message ||
            'Gagal membuat akun pengguna.',
        },
        { status: 400 }
      )
    }

    // Membuat profil Staff secara eksplisit.
    const { error: insertProfileError } =
      await adminClient
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: fullName,
          role: 'staff',
          is_active: true,
        })

    // Jika profil gagal dibuat, hapus akun Auth
    // agar tidak meninggalkan akun tanpa profil.
    if (insertProfileError) {
      await adminClient.auth.admin.deleteUser(
        authData.user.id
      )

      console.error(
        'Gagal membuat profil Staff:',
        insertProfileError.message
      )

      return NextResponse.json(
        { error: 'Akun gagal diselesaikan. Silakan coba lagi.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        message: 'Akun Staff berhasil dibuat.',
        user: {
          id: authData.user.id,
          email: authData.user.email,
          full_name: fullName,
          role: 'staff',
          is_active: true,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create Staff error:', error)

    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    // Memeriksa sesi pengguna.
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      )
    }

    // Memastikan pemanggil adalah Admin aktif.
    const { data: profile, error: profileError } =
      await supabase
        .from('profiles')
        .select('role, is_active')
        .eq('id', user.id)
        .maybeSingle()

    if (
      profileError ||
      !profile ||
      profile.role !== 'admin' ||
      profile.is_active !== true
    ) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses.' },
        { status: 403 }
      )
    }

    // Membaca data permintaan.
    const body = await request.json()

    const userId =
      typeof body.userId === 'string'
        ? body.userId.trim()
        : ''

    const isActive = body.isActive

    if (!userId || typeof isActive !== 'boolean') {
      return NextResponse.json(
        { error: 'Data perubahan status tidak valid.' },
        { status: 400 }
      )
    }

    const adminClient = createAdminClient()

    // Hanya akun dengan role Staff yang boleh diubah.
    const { data: targetUser, error: targetError } =
      await adminClient
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .eq('role', 'staff')
        .maybeSingle()

    if (targetError) {
      console.error('Gagal memeriksa akun Staff:', targetError.message)

      return NextResponse.json(
        { error: 'Gagal memeriksa akun Staff.' },
        { status: 500 }
      )
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Akun Staff tidak ditemukan.' },
        { status: 404 }
      )
    }

    // Mengubah status akun Staff.
    const { data: updatedUser, error: updateError } =
      await adminClient
        .from('profiles')
        .update({ is_active: isActive })
        .eq('id', userId)
        .eq('role', 'staff')
        .select('id, is_active')
        .maybeSingle()

    if (updateError || !updatedUser) {
      console.error('Gagal mengubah status Staff:', updateError?.message)

      return NextResponse.json(
        { error: 'Gagal mengubah status akun Staff.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: isActive
        ? 'Akun Staff berhasil diaktifkan.'
        : 'Akun Staff berhasil dinonaktifkan.',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Update Staff status error:', error)

    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}
