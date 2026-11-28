# DEVELOPMENT PLAN — Versatile Invoice

**Pendekatan:** milestone-by-milestone. Jangan mulai milestone berikutnya sebelum hasil milestone aktif diuji dan disetujui Product Owner.

## Milestone 0 — Project decisions & setup (sebelum coding fitur)
Tujuan:
- Konfirmasi keputusan bisnis pada `PROJECT_SPEC.md` dan `INVOICE_RULES.md`.
- Pastikan akun GitHub, Supabase, Vercel, Node.js, Git, VS Code, Gemini Code Assist tersedia.
- Tentukan strategi development dan production environment.

Output:
- Keputusan bisnis tercatat.
- Repository Git siap.
- Project Supabase dev tersedia atau rencana pembuatannya disetujui.
- Tidak ada implementasi fitur aplikasi pada milestone ini.

Acceptance:
- Semua keputusan yang dibutuhkan untuk schema dan invoice calculation sudah diputuskan atau diberi default eksplisit oleh Product Owner.

## Milestone 1 — Project foundation
Scope:
- Inisialisasi Next.js App Router + TypeScript.
- Tailwind CSS.
- ESLint.
- Struktur folder dasar.
- Environment variable template.
- README setup lokal.
- Halaman placeholder minimal.
- Git ignore.

Output:
- Aplikasi berjalan lokal.
- `npm run lint`, `npx tsc --noEmit`, dan build berjalan.
- Tidak ada integrasi Supabase atau fitur invoice dulu kecuali konfigurasi placeholder yang disetujui.

## Milestone 2 — UI shell
Scope:
- App shell, sidebar, topbar, responsive layout.
- Halaman placeholder Dashboard, Invoice History, Create Invoice, Customer, Settings.
- Komponen dasar, empty/loading/error states.
- Design tokens.

Output:
- Navigasi dan layout konsisten.
- Responsive desktop/mobile.
- Belum ada operasi database.

## Milestone 3 — Supabase foundation & authentication
Scope:
- Supabase client/server setup.
- Environment variables.
- Profiles dan role.
- Login/logout.
- Protected routes.
- RLS dan policy.
- Admin bootstrap yang aman.

Output:
- Admin dan Staff dapat login.
- User tanpa login tidak dapat membuka halaman privat.
- Uji RLS membuktikan staff tidak bisa mengubah role sendiri.
- Tidak ada service role secret di client.

## Milestone 4 — Company settings & customer management
Scope:
- Company settings.
- Customer CRUD sesuai role.
- Search dan list.
- Snapshot data untuk invoice belum dibuat sampai invoice module.

Output:
- Data perusahaan dan customer tersimpan.
- Hak akses teruji.
- Validasi server-side.

## Milestone 5 — Invoice calculation/domain engine
Scope:
- Fungsi murni kalkulasi item/subtotal/tax/total sesuai keputusan final.
- Decimal-safe calculation.
- Unit tests untuk test cases.
- Nomor invoice atomik di database.

Output:
- Formula terdokumentasi.
- Semua test perhitungan lulus.
- Tidak ada perhitungan total yang hanya dipercaya dari browser.

## Milestone 6 — Invoice creation & persistence
Scope:
- Form invoice.
- Dynamic line items.
- Customer selection/manual sesuai keputusan.
- Preview data.
- Save draft/issue sesuai lifecycle.
- Snapshot customer/company/payment.
- Edit/cancel rules.

Output:
- User dapat membuat dan menyimpan invoice.
- Nomor unik.
- Invoice muncul pada detail/history.
- Audit metadata benar.

## Milestone 7 — Invoice history & dashboard
Scope:
- Search.
- Date/status filters.
- Pagination.
- Dashboard metrics dasar.
- Detail invoice.
- Role-based actions.

Output:
- Data history benar.
- Filter dan pagination teruji.
- Dashboard sesuai akses user.

## Milestone 8 — Print/PDF
Scope:
- Print layout A4 portrait.
- Mengikuti susunan workbook.
- Hide app UI saat print.
- PDF download.
- Multi-page handling.

Output:
- Uji cetak 1 item, 17 item, dan lebih dari 17 item.
- Tidak ada kolom/teks terpotong.
- Snapshot data digunakan.

## Milestone 9 — Hardening & QA
Scope:
- Security review.
- RLS test.
- Input validation.
- Error handling.
- Responsive checks.
- Concurrent invoice numbering test.
- Backup/recovery plan.
- Production build.

Output:
- Checklist QA selesai.
- Known issues didokumentasikan.
- Tidak ada secret di Git.

## Milestone 10 — Deployment
Scope:
- GitHub repository.
- Vercel project.
- Environment variables production.
- Supabase production configuration.
- Domain (opsional).
- Smoke test production.

Output:
- Aplikasi online.
- Admin dapat login.
- Buat, simpan, cari, print invoice berjalan di production.
- Kuota dan batas Vercel Hobby/Supabase dipantau.

## Definition of done per milestone
- Scope terpenuhi.
- Diff file diperiksa.
- Lint/typecheck/test/build sesuai relevansi berhasil.
- Tidak ada error kritis.
- Perubahan dicommit.
- Product Owner menerima ringkasan dan menyetujui milestone berikutnya.

## Aturan Vercel Hobby
Sebelum deployment produksi, verifikasi ketentuan dan limit paket Hobby yang berlaku pada saat itu. Pastikan penggunaan proyek sesuai ketentuan plan. Jangan menganggap plan gratis tanpa batas atau mengandalkan batas kuota yang mungkin berubah.
