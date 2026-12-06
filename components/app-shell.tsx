
'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import AppSidebar from '@/components/app-sidebar'
import AppHeader from '@/components/app-header'

type AppShellProps = {
  children: ReactNode
  role: 'admin' | 'staff' | null
}

export default function AppShell({
  children,
  role,
}: AppShellProps) {
  const pathname = usePathname()

  // Halaman Login tidak menggunakan Sidebar dan Header.
  const isAuthPage = pathname === '/login'

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <>
      <AppSidebar isAdmin={role === 'admin'} />

      <main className="min-h-screen pt-16 md:ml-[260px] md:pt-0">
        <AppHeader role={role} />
        {children}
      </main>
    </>
  )
}

