
export const instant = false
import { connection } from 'next/server'
import type { Metadata } from 'next'
import AppSidebar from '@/components/app-sidebar'
import AppHeader from '@/components/app-header'
import { createClient } from '@/lib/supabase/server'
import './globals.css'

export const metadata: Metadata = {
  title: 'Versatile Invoice',
  description:
    'Aplikasi pengelolaan invoice penjualan Versatile Packing Supplier.',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  await connection()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isAdmin = false

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .maybeSingle()

    isAdmin =
      profile?.role === 'admin' &&
      profile?.is_active === true
  }

  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <AppSidebar isAdmin={isAdmin} />

        <main className="min-h-screen pt-16 md:ml-[260px] md:pt-0">
          <AppHeader />

          {children}
        </main>
      </body>
    </html>
  )
}
