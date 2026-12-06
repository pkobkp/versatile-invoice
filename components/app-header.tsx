
import {
  ChevronRight,
  House,
  UserRound,
} from 'lucide-react'

type AppHeaderProps = {
  role: 'admin' | 'staff' | null
}

export default function AppHeader({ role }: AppHeaderProps) {
  const roleLabel =
    role === 'admin'
      ? 'Administrator'
      : role === 'staff'
        ? 'Staff'
        : 'Pengguna'

  return (
    <header className="border-b border-[#e3eae5] bg-white">
      <div className="mx-auto flex min-h-[76px] max-w-5xl items-center justify-between gap-4 px-5 md:px-0">

        {/* Page Information */}
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[#17251c] md:text-xl">
            Dashboard
          </h2>

          <p className="mt-0.5 text-xs text-[#647268] md:text-sm">
            Selamat datang di Versatile Invoice
          </p>

          {/* Breadcrumb */}
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <House size={12} className="text-[#94a198]" />

            <span className="text-[#94a198]">
              Beranda
            </span>

            <ChevronRight
              size={12}
              className="text-[#94a198]"
            />

            <span className="font-semibold text-[#16834a]">
              Dashboard
            </span>
          </div>
        </div>

        {/* User Profile */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-[#17251c]">
              {roleLabel}
            </p>

            <p className="text-[10px] text-[#94a198]">
              Versatile Packing Supplier
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d7ecdf] bg-[#e8f5ed] text-[#16834a]">
            <UserRound size={19} />
          </div>
        </div>

      </div>
    </header>
  )
}
