# PROMPTS — Gemini Code Assist

Gunakan satu prompt per milestone. Jangan kirim seluruh prompt sekaligus. Pastikan Gemini membaca `GEMINI.md` dan dokumen relevan.

## Prompt 0 — Orientasi proyek (tanpa coding)
```text
Baca GEMINI.md dan seluruh dokumen dalam docs/. Periksa juga workbook di reference/ jika tersedia.
Jangan membuat atau mengubah kode apa pun.
Buat ringkasan pemahaman proyek, scope in-scope/out-of-scope, daftar keputusan bisnis yang masih pending, konflik antar dokumen, serta pertanyaan yang harus dijawab Product Owner sebelum coding.
Jangan menebak jawaban. Sampaikan dalam Bahasa Indonesia dan tunggu instruksi.
```

## Prompt 1 — Project foundation
```text
Baca GEMINI.md, PROJECT_SPEC.md, dan DEVELOPMENT_PLAN.md.
Kerjakan hanya Milestone 1 — Project Foundation.
Sebelum mengubah file, tampilkan rencana, daftar file yang dibuat/diubah, dependency yang diperlukan, dan command yang akan dijalankan.
Inisialisasi Next.js App Router dengan TypeScript, Tailwind CSS, ESLint, struktur folder awal, README, .gitignore, dan .env.example.
Buat hanya halaman placeholder sederhana untuk memastikan aplikasi berjalan.
Jangan buat fitur invoice, database, authentication, atau milestone berikutnya.
Jalankan lint, npx tsc --noEmit, dan build. Laporkan output aktual dan tunggu persetujuan.
```

## Prompt 2 — UI shell
```text
Baca GEMINI.md, PROJECT_SPEC.md, dan UI_DESIGN.md.
Kerjakan hanya Milestone 2 — UI Shell.
Buat app shell responsive, sidebar, topbar, navigasi, design tokens, serta placeholder page untuk Dashboard, Buat Invoice, Riwayat Invoice, Customer, dan Pengaturan.
Gunakan data dummy yang jelas ditandai sebagai dummy. Jangan menghubungkan database dan jangan membuat perhitungan invoice.
Tampilkan rencana dan file yang akan diubah sebelum coding. Setelah selesai jalankan lint/typecheck/build dan laporkan hasil aktual. Tunggu persetujuan.
```

## Prompt 3 — Supabase & authentication
```text
Baca GEMINI.md, PROJECT_SPEC.md, DATABASE_DESIGN.md, dan DEVELOPMENT_PLAN.md.
Kerjakan hanya Milestone 3 — Supabase Foundation & Authentication.
Sebelum coding, jelaskan skema, migration SQL, RLS policies, dan strategi bootstrap Admin.
Jangan pernah mengekspos service role key ke browser.
Jangan izinkan user mengubah role sendiri.
Implementasikan login/logout, protected routes, profiles, role Admin/Staff, dan RLS yang sesuai keputusan yang sudah disetujui.
Jika keputusan akses belum final, berhenti dan tanyakan.
Uji akses sebagai Admin, Staff, dan user tanpa sesi. Laporkan hasil test aktual. Tunggu persetujuan.
```

## Prompt 4 — Company settings & customer
```text
Baca GEMINI.md, PROJECT_SPEC.md, DATABASE_DESIGN.md, dan UI_DESIGN.md.
Kerjakan hanya Milestone 4 — Company Settings & Customer Management.
Implementasikan company settings dan customer CRUD sesuai role/policy yang disetujui.
Validasi di server, gunakan RLS, dan buat pencarian customer.
Jangan membuat invoice dahulu.
Tampilkan rencana, migration yang diperlukan, file yang diubah, test yang dijalankan, dan hasilnya. Tunggu persetujuan.
```

## Prompt 5 — Invoice calculation engine
```text
Baca GEMINI.md, INVOICE_RULES.md, DATABASE_DESIGN.md, dan PROJECT_SPEC.md.
Kerjakan hanya Milestone 5 — Invoice Calculation/Domain Engine.
Sebelum coding, pastikan seluruh keputusan formula, currency, quantity precision, tax, shipping, DP, rounding, dan numbering sudah disetujui.
Jika ada yang pending, jangan menebak; ajukan pertanyaan.
Implementasikan kalkulasi decimal-safe dan unit tests. Hitung ulang di trusted server/database, bukan percaya nilai total dari client.
Gunakan contoh workbook sebagai regression test: 472 x 200000 = 94400000; 163 x 200000 = 32600000; subtotal dua item = 127000000.
Implementasikan nomor invoice atomik hanya jika format/reset policy sudah disetujui.
Laporkan test aktual dan tunggu persetujuan.
```

## Prompt 6 — Invoice creation
```text
Baca GEMINI.md, PROJECT_SPEC.md, DATABASE_DESIGN.md, UI_DESIGN.md, dan INVOICE_RULES.md.
Kerjakan hanya Milestone 6 — Invoice Creation & Persistence.
Buat form invoice dengan field yang mengikuti workbook: DATE, INVOICE #, Customer ID, BILL TO, DESCRIPTION, Price, Quantity, AMOUNT, Subtotal, Shipping, Tax rate, Tax due, Other (DP), TOTAL Due, OTHER COMMENTS, Payment Information.
Gunakan kalkulasi domain engine yang sudah diuji. Simpan snapshot company/customer/payment dan line items.
Terapkan role checks, RLS, validasi server, transaction-safe numbering, dan cegah double submit.
Jangan menambah modul di luar invoice. Tampilkan rencana sebelum coding, lalu test seluruh alur create/save/detail. Tunggu persetujuan.
```

## Prompt 7 — History & dashboard
```text
Baca GEMINI.md, PROJECT_SPEC.md, DATABASE_DESIGN.md, dan UI_DESIGN.md.
Kerjakan hanya Milestone 7 — Invoice History & Dashboard.
Implementasikan daftar invoice, pencarian nomor/customer, filter tanggal/status, pagination, detail, dan ringkasan dashboard.
Semua query harus menghormati hak akses. Jangan membuat laporan keuangan kompleks.
Uji empty state, loading, error, filter, pagination, dan role. Laporkan hasil aktual dan tunggu persetujuan.
```

## Prompt 8 — Print/PDF
```text
Baca GEMINI.md, PROJECT_SPEC.md, UI_DESIGN.md, dan INVOICE_RULES.md.
Kerjakan hanya Milestone 8 — Print/PDF.
Buat dokumen invoice A4 portrait yang mengikuti struktur workbook asli: header perusahaan, INVOICE, date/number/customer ID, BILL TO, tabel item, totals, OTHER COMMENTS, payment information, dan footer.
Gunakan snapshot invoice, bukan data master yang bisa berubah.
Sembunyikan navigasi/tombol saat print. Uji 1 item, 17 item, dan lebih dari 17 item; pastikan tidak ada baris atau total terpotong.
Jangan mengklaim satu halaman jika konten membutuhkan beberapa halaman. Laporkan hasil aktual dan tunggu persetujuan.
```

## Prompt 9 — QA & security
```text
Baca GEMINI.md dan seluruh dokumen proyek.
Lakukan audit Milestone 9 — Hardening & QA tanpa menambah fitur baru.
Periksa auth, role, RLS, server-side validation, secret exposure, invoice numbering concurrency, calculation correctness, snapshot behavior, error handling, responsive layout, print output, dan dependency vulnerabilities yang dapat diperiksa secara lokal.
Jangan melakukan perubahan besar tanpa menyajikan temuan dan rencana terlebih dahulu.
Klasifikasikan temuan Critical/High/Medium/Low, perbaiki hanya setelah rencana disetujui, lalu jalankan ulang test.
```

## Prompt 10 — Deployment
```text
Baca GEMINI.md, PROJECT_SPEC.md, dan DEVELOPMENT_PLAN.md.
Siapkan deployment Milestone 10 ke Vercel dan Supabase production.
Sebelum melakukan tindakan, tampilkan daftar environment variables yang diperlukan (nama saja, jangan minta saya menempelkan secret ke chat), konfigurasi Supabase Auth URL, migration, build, dan smoke test.
Jangan mengirim secret ke repository atau browser. Verifikasi batas dan ketentuan Vercel Hobby yang berlaku.
Jangan mengklaim deployment berhasil sebelum platform mengonfirmasi dan smoke test production selesai.
```

## Prompt debugging umum
```text
Jangan langsung mengubah kode.
Baca error berikut dan telusuri penyebabnya berdasarkan file serta alur yang relevan.
Jelaskan:
1. akar masalah yang paling mungkin;
2. file/komponen terkait;
3. apakah perubahan berisiko memengaruhi modul lain;
4. rencana perbaikan minimal;
5. test yang akan dijalankan.
Tunggu persetujuan sebelum melakukan perubahan yang luas.
Setelah disetujui, perbaiki dan laporkan hasil test aktual.
```

## Prompt code review sebelum commit
```text
Review perubahan sejak commit terakhir.
Jangan mengubah kode dahulu.
Periksa scope creep, TypeScript, validasi, authorization, RLS, query database, handling error, aksesibilitas, responsive layout, dan kemungkinan regression.
Tampilkan daftar temuan berdasarkan tingkat risiko serta rekomendasi. Tunggu instruksi.
```
