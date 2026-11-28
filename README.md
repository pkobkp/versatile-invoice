
# Versatile Invoice

Aplikasi web multi-user untuk membuat, menyimpan,
mencari, mengelola, dan mencetak invoice penjualan
Versatile Packing Supplier.

## Teknologi

- Next.js App Router
- TypeScript
- Tailwind CSS
- ESLint
- Supabase PostgreSQL (rencana Milestone 3)
- Supabase Auth (rencana Milestone 3)
- Vercel Hobby (target deployment)

## Persiapan

Pastikan Node.js dan npm sudah terpasang.

## Instalasi

```bash
npm install
```

## Menjalankan development server

```bash
npm run dev
```

Buka http://localhost:3000

## Pemeriksaan kode

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Struktur proyek

- app/: halaman dan layout Next.js
- docs/: dokumentasi spesifikasi proyek
- reference/: workbook invoice sumber
- public/: aset statis
- .env.example: template environment variables

## Batas Milestone 1

Milestone ini hanya menyiapkan fondasi proyek.

Belum ada:
- Authentication
- Database
- Customer management
- Invoice creation
- Invoice calculation
- PDF generation

## Panduan proyek

Baca GEMINI.md dan seluruh dokumen dalam docs/
sebelum mengembangkan milestone berikutnya.
