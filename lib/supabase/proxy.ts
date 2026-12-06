
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })

          supabaseResponse = NextResponse.next({
            request,
          })

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })

          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value)
          })
        },
      },
    },
  )

  const {
  data,
  error: claimsError,
} = await supabase.auth.getClaims()

const userId = data?.claims?.sub

// Pengguna belum login: lanjutkan permintaan.
if (claimsError || !userId) {
  return supabaseResponse
}

  // Periksa status akun pada tabel profiles.
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('is_active')
    .eq('id', userId)
    .maybeSingle()

  // Jika gagal memeriksa database, blokir sementara akses.
  if (profileError) {
    console.error('Gagal memeriksa status akun:', profileError.message)

    return NextResponse.json(
      { error: 'Status akun gagal diverifikasi. Silakan coba lagi.' },
      { status: 503 },
    )
  }

  // Akun tidak ditemukan atau sudah dinonaktifkan.
  if (!profile || profile.is_active !== true) {
    await supabase.auth.signOut()

    const redirectUrl = new URL('/login?reason=inactive', request.url)
    const redirectResponse = NextResponse.redirect(redirectUrl)

    // Pastikan cookie sesi yang dihapus ikut dikirim ke browser.
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })

    return redirectResponse
  }

  return supabaseResponse
}
