
export const instant = false

import { connection } from 'next/server'
import type { Metadata } from 'next'
import AppShell from '@/components/app-shell'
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

  let role: 'admin' | 'staff' | null = null

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .maybeSingle()

    if (profile?.is_active === true) {
      if (profile.role === 'admin' || profile.role === 'staff') {
        role = profile.role
      }
    }
  }

  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <AppShell role={role}>
          {children}
        </AppShell>
      </body>
    </html>
  )
}
