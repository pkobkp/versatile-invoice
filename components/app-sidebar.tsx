
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FilePlus2,
  History,
  Users,
  Settings,
  ReceiptText,
  UserCog,
  Menu,
  X,
} from 'lucide-react'

type AppSidebarProps = {
  isAdmin: boolean
}

export default function AppSidebar({
  isAdmin,
}: AppSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const navigation = [
    {
      title: 'MENU UTAMA',
      items: [
        {
          label: 'Dashboard',
          href: '/dashboard',
          icon: LayoutDashboard,
        },
        {
          label: 'Buat Invoice',
          href: '/invoices/new',
          icon: FilePlus2,
        },
        {
          label: 'Riwayat Invoice',
          href: '/invoices',
          icon: History,
        },
      ],
    },
    {
      title: 'DATA MASTER',
      items: [
        {
          label: 'Customer',
          href: '/customers',
          icon: Users,
        },
        ...(isAdmin
          ? [
              {
                label: 'Manajemen User',
                href: '/users',
                icon: UserCog,
              },
            ]
          : []),
      ],
    },
  ]

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka menu navigasi"
        aria-expanded={isOpen}
        className="no-print fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#16834a] shadow-sm md:hidden"
      >
        <Menu size={21} />
      </button>

      {isOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#e3eae5] bg-white transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#e3eae5] px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16834a] text-white">
              <ReceiptText size={22} />
            </div>

            <div>
              <h1 className="text-[16px] font-bold tracking-wide text-[#17251c]">
                VERSATILE
              </h1>

              <p className="text-[10px] font-medium tracking-[1.5px] text-[#94a198]">
                INVOICE MANAGEMENT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup sidebar"
            className="rounded-lg p-2 text-[#647268] hover:bg-[#f1f5f2] md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-[#94a198]">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      aria-current={
                        isActive ? 'page' : undefined
                      }
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#e8f5ed] text-[#16834a]'
                          : 'text-[#647268] hover:bg-[#f1f5f2] hover:text-[#17251c]'
                      }`}
                    >
                      <Icon size={19} strokeWidth={1.9} />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-[#94a198]">
              PREFERENSI
            </p>

            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              aria-current={
                pathname === '/settings' ? 'page' : undefined
              }
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-colors ${
                pathname === '/settings'
                  ? 'bg-[#e8f5ed] text-[#16834a]'
                  : 'text-[#647268] hover:bg-[#f1f5f2] hover:text-[#17251c]'
              }`}
            >
              <Settings size={19} strokeWidth={1.9} />
              <span>Pengaturan</span>
            </Link>
          </div>
        </nav>

        <div className="border-t border-[#e3eae5] p-4">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f5ed] text-[#16834a]">
              <Users size={19} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#17251c]">
                {isAdmin ? 'Administrator' : 'Staff / Pengguna'}
              </p>

              <p className="truncate text-[11px] text-[#94a198]">
                Versatile Packing Supplier
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
