# UI DESIGN — Versatile Invoice

## 1. Arah desain
Desain profesional, bersih, modern, minim distraksi. Tujuan utama adalah menyelesaikan pembuatan invoice dengan cepat dan menampilkan hasil cetak yang rapi.

- Platform: responsive web.
- Bahasa UI aplikasi: Bahasa Indonesia.
- Label pada dokumen invoice mengikuti template sumber (misalnya `BILL TO`, `DESCRIPTION`, `Price`, `Quantity`, `AMOUNT`, `TOTAL Due`) kecuali Product Owner menyetujui terjemahan.
- Desktop menjadi prioritas untuk proses input panjang; mobile tetap dapat digunakan.
- Jangan membuat dashboard terlalu ramai.

## 2. Navigasi utama
Sidebar:
1. Dashboard
2. Buat Invoice
3. Riwayat Invoice
4. Customer
5. Pengaturan (Admin only)
6. Manajemen Pengguna (Admin only)

Header:
- Nama aplikasi / company switch tidak diperlukan pada single-company versi pertama.
- User menu dan logout.
- Breadcrumb sederhana.

## 3. Halaman

### 3.1 Login
- Logo/nama Versatile Invoice.
- Email.
- Password.
- Tombol masuk.
- Pesan error generik yang tidak membocorkan apakah email terdaftar.
- Tidak ada sign-up publik secara default.

### 3.2 Dashboard
- Tombol utama `Buat Invoice`.
- Kartu ringkasan: jumlah invoice, total invoice sesuai filter/periode yang jelas, invoice terbaru.
- Tabel invoice terbaru dengan nomor, tanggal, customer, total, status, aksi.
- Hindari chart kompleks pada versi pertama.

### 3.3 Riwayat Invoice
- Search nomor invoice/customer.
- Filter rentang tanggal dan status.
- Tabel: nomor, tanggal, customer, total, status, pembuat, aksi.
- Aksi: detail, edit (sesuai izin/status), print/download, cancel (sesuai izin).
- Pagination bila data bertambah.

### 3.4 Customer
- Tabel customer: Customer ID, nama, telepon, alamat, status.
- Search.
- Tambah/edit melalui form atau drawer/modal.
- Konfirmasi sebelum menonaktifkan customer yang pernah dipakai.
- Customer lama tidak mengubah snapshot invoice.

### 3.5 Create Invoice
Layout desktop dua area:
- Area kiri/utama: form input.
- Area kanan: ringkasan/preview yang diperbarui secara live.
Pada layar sempit, area ditumpuk.

Bagian form:
A. Invoice Information
- Invoice Number (otomatis; tampil read-only kecuali manual disetujui)
- Date
- Customer ID

B. Bill To
- Pilih customer tersimpan atau input manual (keputusan pending).
- Nama, alamat, telepon.

C. Items
- Grid dengan kolom Description, Price, Quantity, Amount.
- Tambah baris, hapus baris.
- Amount read-only dan dihitung otomatis.
- Input angka memiliki format yang jelas; jangan membingungkan pemisah ribuan/desimal.
- Dukung keyboard navigation yang wajar.

D. Totals
- Subtotal
- Shipping
- Tax rate
- Tax due (otomatis)
- Other (DP)
- Total Due

E. Other Comments dan Payment Information
- Comments.
- Informasi pembayaran default dari company settings; kemampuan override per invoice masih perlu keputusan.
- Preview dan tombol simpan.

Tombol:
- Simpan Draft (jika status draft disetujui).
- Simpan/Issue Invoice (sesuai lifecycle final).
- Preview.
- Batalkan kembali dengan peringatan jika ada perubahan belum disimpan.

### 3.6 Invoice detail / preview
Tampilkan dokumen bersih, mengikuti urutan workbook:
1. Company name dan `INVOICE`.
2. Date, Invoice #, Customer ID.
3. BILL TO.
4. Tabel Description / Price / Quantity / Amount.
5. Subtotal, Shipping, Tax rate, Tax due, Other (DP), TOTAL Due.
6. OTHER COMMENTS.
7. Instruksi pembayaran.
8. Thank You For Your Business!

Data harus berasal dari snapshot invoice, bukan master customer/company yang berubah.

### 3.7 Settings
- Company profile.
- Contact details.
- Logo.
- Payment details.
- Currency/number format.
- Invoice numbering.
- Default comments.
Field yang belum diputuskan tidak boleh di-hardcode sebagai final.

## 4. Print design
- Kertas target awal: A4 portrait, mengikuti orientasi workbook.
- Dokumen putih, tipografi mudah dibaca, margin konsisten.
- Header dan footer terjaga.
- Hide sidebar, topbar, buttons, form controls saat print.
- Jangan memotong baris item.
- Jika lebih dari satu halaman, ulangi header tabel bila memungkinkan dan tampilkan nomor halaman.
- Uji dengan 1 item, 17 item, dan lebih dari 17 item.
- Jangan menjanjikan satu halaman untuk jumlah item tak terbatas.
- PDF harus konsisten dengan tampilan print.

## 5. Komponen reusable
- `AppShell`
- `Sidebar`
- `Topbar`
- `PageHeader`
- `DataTable`
- `SearchInput`
- `DateRangeFilter`
- `StatusBadge`
- `CustomerSelector`
- `InvoiceItemsEditor`
- `MoneyInput`
- `InvoiceTotals`
- `InvoiceDocument`
- `PrintActions`
- `ConfirmDialog`
- `FormField`
- `EmptyState`
- `LoadingState`
- `ErrorState`

## 6. UX dan aksesibilitas
- Label form eksplisit.
- Focus state terlihat.
- Tombol memiliki label jelas.
- Error ditampilkan dekat field.
- Loading state saat simpan.
- Cegah double submit.
- Konfirmasi untuk cancel/delete.
- Format angka tidak boleh mengubah nilai tanpa sepengetahuan user.
- Gunakan semantic HTML.
- Warna status tidak menjadi satu-satunya penanda.

## 7. Visual tokens awal
Nilai final dapat disesuaikan saat implementasi:
- Background aplikasi: abu-abu sangat muda/netral.
- Surface/card: putih.
- Primary: navy/blue gelap profesional.
- Text: charcoal.
- Border: abu-abu lembut.
- Radius: sedang, konsisten.
- Shadow: minimal.
- Font: sans-serif modern.
- Invoice print: hitam/abu-abu, warna aksen seperlunya agar hemat tinta.

Jangan menghabiskan waktu membuat animasi atau visual dekoratif yang tidak membantu alur invoice.
