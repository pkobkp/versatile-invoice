# PROJECT SPECIFICATION — Versatile Invoice

**Status:** Blueprint awal — belum masuk tahap coding  
**Product:** Versatile Invoice  
**Business:** Versatile Packing Supplier (nama di workbook: “Versatile Packing Supplier”)  
**Platform:** Web application, multi-user  
**Primary reference:** `reference/Keen printing 1674 (2).xlsx`

## 1. Ringkasan produk

Versatile Invoice adalah aplikasi web internal untuk membuat, menyimpan, mencari, melihat kembali, dan mencetak invoice penjualan. Aplikasi menggantikan proses pembuatan nota berbasis Excel dengan proses web yang terpusat dan dapat digunakan beberapa user.

Aplikasi harus mempertahankan struktur informasi invoice dari workbook referensi. Fokus produk adalah invoice; bukan sistem operasional bisnis secara menyeluruh.

## 2. Tujuan
- Mempercepat pembuatan invoice.
- Mengurangi kesalahan hitung melalui kalkulasi terpusat.
- Menjaga format invoice konsisten.
- Menyimpan histori invoice secara terpusat.
- Memungkinkan beberapa user bekerja dengan data yang sama sesuai hak akses.
- Memudahkan preview, cetak, dan unduh PDF.

## 3. Di luar scope
Tidak termasuk:
- inventory/stok;
- pembelian dan penerimaan barang;
- supplier management;
- HPP/costing;
- POS/kasir;
- akuntansi/jurnal;
- laporan keuangan kompleks;
- payment gateway atau rekonsiliasi bank;
- pengiriman/logistik sebagai modul tersendiri.

Shipping hanya merupakan field biaya pada invoice, bukan modul pengiriman.

## 4. Acuan workbook dan hasil pembacaan

Workbook memiliki satu worksheet bernama `Invoice1`, area sampai kolom J dan baris 48, dengan orientasi print portrait. Struktur yang terlihat:

### Identitas dan header
- `A1:C1`: `Versatile Packing Supplier`
- `F1:G1`: `INVOICE`
- `F3`: `DATE:` dan `G3`: tanggal
- `A4`: `Jebres, Surakarta, Jawa Tengah`
- `A5`: `Phone: 089604740629`
- `F4`: `INVOICE #` dan `G4`: nomor invoice
- `F5`: `Customer ID` dan `G5`: Customer ID

### Bill To
- `A9`: `BILL TO`
- `A10`: nama customer
- `A11`: alamat customer
- `A12`: nomor telepon customer

### Tabel item
Header pada row 16:
- `DESCRIPTION`
- `Price`
- `Quantity`
- `AMOUNT`

Baris item tersedia pada row 17 sampai row 33 (17 baris visual yang disediakan template). Contoh data:
- `16 pet starindo ` — Price 472 — Quantity 200000 — Amount formula `=E17*F17`
- `Lid strawless ` — Price 163 — Quantity 200000 — Amount formula `=E18*F18`

### Ringkasan dan footer
- Row 34: `Subtotal`
- Row 35: `Shipping`
- Row 36: `OTHER COMMENTS` dan `Tax rate`
- Row 37: `Tax due`
- Row 38: `Other(DP)`
- Row 39: `TOTAL Due`
- Row 40: formula teks yang memeriksa `F1="Receipt"`; pada workbook saat ini F1 adalah bagian judul `INVOICE`, sehingga formula ini tidak boleh dianggap sebagai aturan status pembayaran yang telah tervalidasi.
- Row 41: `Make all checks payable to`
- Row 42: `[Versatile Packaging]`
- Row 43: `(0)770783666`
- Row 44: `Elsa Punia Rohana (BCA)`
- Row 48: `Thank You For Your Business!`
- Komentar pada row 38: `1. Please include the invoice number on your check`

Contoh workbook:
- Tanggal: 29 October 2026
- Invoice #: 1674
- Customer ID: `[000]`
- Customer: Keen Printing
- Alamat: `Munjul rt 14 / 07 , Kec. Kutasari` dan `Kab. Purbalingga , Jawa Tengah , 53361`
- Telepon: `62 85700618017`
- Subtotal cached: 127,000,000
- Tax rate: 0
- Tax due cached: 0

Catatan:
- Workbook memformat sejumlah nilai dengan simbol `$`, tetapi tidak menyatakan secara eksplisit kebijakan mata uang aplikasi. Jangan menetapkan IDR atau USD tanpa keputusan Product Owner.
- Formula subtotal yang tersimpan di workbook menggunakan referensi `=SUM(G17:G18:G19:G26)` dan hasil cached 127,000,000. Formula ini tidak boleh disalin mentah. Aplikasi harus menggunakan aturan subtotal yang disetujui dan diuji.
- Field Shipping, Other(DP), dan TOTAL Due tampak sebagai label dengan sel nilai kosong pada workbook yang diberikan. Definisi kalkulasi DP belum dijelaskan.
- Workbook menyediakan 17 baris visual item. Aplikasi dapat mendukung penambahan item dinamis, tetapi keputusan apakah output cetak harus dibatasi satu halaman atau boleh multi-halaman perlu diuji saat implementasi.
- Jangan menganggap placeholder `[Versatile Packaging]`, `(0)770783666`, atau detail lain sebagai data final perusahaan tanpa konfirmasi.

## 5. Pengguna dan hak akses

Rancangan awal memiliki dua role:

### Admin
- Login/logout.
- Melihat seluruh invoice.
- Membuat invoice.
- Melihat detail dan mencetak invoice.
- Mengedit invoice sesuai aturan status.
- Membatalkan invoice.
- Mengelola customer.
- Mengelola user/role (melalui mekanisme admin yang aman).
- Mengelola pengaturan perusahaan dan pembayaran.

### Staff
- Login/logout.
- Melihat invoice bersama (default rancangan; perlu konfirmasi).
- Membuat invoice.
- Melihat dan mencetak invoice.
- Mengelola customer (default rancangan; perlu konfirmasi).
- Tidak menghapus/membatalkan invoice kecuali diizinkan secara eksplisit.

**PENDING DECISION:** apakah staff dapat mengedit invoice yang dibuat user lain; apakah invoice dapat dihapus atau hanya dibatalkan; apakah semua user boleh melihat semua invoice.

## 6. Modul dan fitur

### 6.1 Authentication
- Login email/password.
- Logout.
- Proteksi halaman aplikasi.
- Role Admin/Staff.
- Tidak ada pendaftaran publik terbuka secara default; akun dibuat oleh Admin atau melalui proses undangan yang dipilih.

### 6.2 Dashboard
- Ringkasan jumlah invoice.
- Ringkasan nilai invoice.
- Invoice terbaru.
- Akses cepat Create Invoice.
- Angka dashboard harus berasal dari database dan menghormati hak akses.
- Jangan membuat metrik kompleks di luar kebutuhan invoice.

### 6.3 Customer
- Daftar customer.
- Tambah, lihat, edit customer.
- Field awal: customer code/ID, name, address, phone, optional email, notes.
- Pencarian nama/kode customer.
- Data customer yang digunakan pada invoice disalin sebagai snapshot ke invoice.

### 6.4 Create/Edit Invoice
- Tanggal invoice.
- Nomor invoice otomatis (format masih pending).
- Customer tersimpan atau input customer manual (pilihan masih pending).
- Customer ID, nama, alamat, telepon.
- Baris item dinamis: Description, Price, Quantity, Amount.
- Shipping.
- Tax rate dan Tax due.
- Other (DP).
- Other Comments.
- Payment Information.
- Preview sebelum finalisasi.
- Validasi angka, field wajib, dan perhitungan.
- Simpan sebagai draft; aturan penerbitan/finalisasi masih pending.

### 6.5 Invoice detail/history
- Tabel daftar invoice.
- Cari nomor invoice/customer.
- Filter tanggal/status.
- Buka detail.
- Edit sesuai aturan status dan role.
- Cetak ulang/download PDF.
- Status dan audit trail.

### 6.6 Company settings
- Nama perusahaan.
- Alamat.
- Telepon.
- Logo (opsional).
- Informasi pembayaran: nama penerima, bank, nomor rekening, instruksi pembayaran.
- Format nomor invoice.
- Mata uang dan format angka.
- Data footer dan komentar default.

## 7. Alur utama
1. User login.
2. User membuka dashboard.
3. User memilih Create Invoice.
4. User memilih customer tersimpan atau memasukkan detail customer.
5. User menambahkan satu atau lebih item.
6. Aplikasi menghitung Amount per item dan ringkasan.
7. User mengisi Shipping, Tax, Other (DP), comments bila diperlukan.
8. User memeriksa preview.
9. User menyimpan invoice.
10. User dapat membuka invoice dari history, mencetak, atau mengunduh PDF.

## 8. Kebutuhan non-fungsional
- Responsive untuk desktop, tablet, dan mobile.
- Tampilan cetak profesional dan mendekati susunan Excel.
- Server-side authorization dan validasi.
- RLS untuk akses database.
- Nomor invoice unik dan aman dari race condition.
- Perhitungan uang presisi.
- Error handling yang jelas.
- Backup dan kebijakan retensi database ditentukan sebelum produksi.
- Tidak ada secret dalam repository.
- Performance cukup untuk penggunaan internal dengan volume invoice wajar; batas aktual bergantung pada paket layanan yang digunakan.

## 9. Kriteria penerimaan produk
- User yang belum login tidak dapat mengakses halaman privat.
- Admin dan Staff hanya dapat melakukan tindakan sesuai izin.
- Dua user dapat menggunakan aplikasi pada waktu yang sama.
- Nomor invoice tidak duplikat walaupun dibuat bersamaan.
- Amount setiap item dihitung benar.
- Subtotal, tax, shipping, DP, dan total mengikuti aturan final yang disetujui.
- Invoice tersimpan dan muncul di history.
- Invoice lama mempertahankan snapshot customer dan item.
- Preview/print menampilkan informasi penting seperti template sumber.
- PDF/print tidak menampilkan elemen navigasi aplikasi.
- Semua operasi penting divalidasi di server/database.

## 10. Keputusan yang harus disetujui sebelum invoice engine final
1. Format nomor invoice dan reset sequence (per tahun atau berlanjut).
2. Mata uang default dan apakah multi-currency diperlukan.
3. Apakah tax rate berupa persen; aturan pembulatan.
4. Makna `Other (DP)`: uang muka pengurang tagihan, biaya tambahan, atau nilai lain.
5. Apakah Shipping menambah total.
6. Apakah Total Due dihitung `Subtotal + Shipping + Tax - DP` atau formula lain.
7. Status invoice dan kapan invoice dianggap resmi/issued.
8. Kebijakan edit/cancel/delete.
9. Akses staff terhadap invoice user lain.
10. Customer wajib tersimpan atau boleh input manual.
11. Informasi rekening final dan apakah dapat diubah per invoice.
12. Timezone bisnis dan format tanggal.
13. Apakah cetak harus satu halaman A4 atau boleh multi-halaman.

## 11. Asumsi teknis awal
- Satu organisasi/perusahaan (single tenant) untuk versi pertama.
- Supabase Auth sebagai identity provider.
- PostgreSQL sebagai database.
- Role aplikasi disimpan dalam tabel profile yang terlindungi; role tidak boleh dipercaya dari input client.
- Semua nominal disimpan sebagai `numeric` dengan skala yang ditentukan sesuai mata uang, atau integer minor units jika skala mata uang telah diputuskan.
- Dokumen invoice menyimpan snapshot customer, company, payment details, dan line items.
- Versi pertama online-first; offline mode tidak termasuk scope.
