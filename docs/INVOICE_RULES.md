# INVOICE RULES — Versatile Invoice

**Penting:** Dokumen ini memisahkan fakta workbook dari aturan yang masih harus disetujui. Gemini tidak boleh mengisi keputusan yang pending dengan tebakan.

## 1. Field dari workbook

| Label workbook | Makna awal | Status |
|---|---|---|
| DATE | Tanggal invoice | Terlihat jelas |
| INVOICE # | Nomor invoice | Terlihat jelas; format otomatis belum diputuskan |
| Customer ID | ID pelanggan | Terlihat jelas |
| BILL TO | Detail penerima invoice | Terlihat jelas |
| DESCRIPTION | Deskripsi item | Terlihat jelas |
| Price | Harga satuan | Terlihat jelas |
| Quantity | Kuantitas | Terlihat jelas |
| AMOUNT | Nilai baris | Formula contoh `Price × Quantity` |
| Subtotal | Jumlah nilai item | Formula sumber tidak boleh disalin mentah |
| Shipping | Biaya shipping | Apakah menambah total: pending |
| Tax rate | Tarif pajak | Workbook menunjukkan 0 |
| Tax due | Nilai pajak | Formula sumber `ROUND(G34*G36,2)` |
| Other(DP) | DP/other | Makna dan efek ke total: pending |
| TOTAL Due | Total tagihan | Formula tidak terisi pada workbook; pending |
| OTHER COMMENTS | Catatan | Terlihat jelas |
| Payment info | Instruksi pembayaran | Terlihat jelas |
| Thank You For Your Business! | Footer | Terlihat jelas |

## 2. Contoh hitung dari workbook
Item 1:
- Description: `16 pet starindo`
- Price: 472
- Quantity: 200000
- Amount: 472 × 200000 = 94,400,000

Item 2:
- Description: `Lid strawless`
- Price: 163
- Quantity: 200000
- Amount: 163 × 200000 = 32,600,000

Subtotal dari dua item tersebut:
- 94,400,000 + 32,600,000 = 127,000,000

Tax rate pada contoh: 0. Tax due cached: 0.

## 3. Rumus dasar yang dapat dipastikan
Untuk setiap item:
`line_amount = unit_price × quantity`

Subtotal:
`subtotal = SUM(line_amount untuk seluruh item yang valid)`

Tax due dari struktur workbook:
`tax_amount = ROUND(subtotal × tax_rate, 2)`

Namun, perlu konfirmasi apakah tax rate dimasukkan sebagai pecahan (contoh 0.11) atau persen (contoh 11). UI sebaiknya menampilkan persen, lalu backend mengonversi secara eksplisit.

## 4. Rumus total — PENDING DECISION
Formula kandidat yang lazim:
`total = subtotal + shipping + tax_amount - down_payment`

Jangan mengimplementasikan formula ini sebagai final sebelum Product Owner mengonfirmasi:
- Shipping menambah total?
- Other (DP) merupakan uang muka yang mengurangi tagihan?
- Apakah Other (DP) dapat menjadi biaya tambahan?
- Apakah ada biaya lain?
- Apakah DP dapat melebihi total?
- Apakah total due berarti sisa tagihan atau total invoice sebelum DP?

Jika DP dapat memiliki tipe, modelkan `other_dp_type` secara eksplisit dan jelaskan efeknya. Jangan memakai satu nilai dengan arti ganda tanpa tipe.

## 5. Presisi dan pembulatan
- Jangan gunakan floating-point JavaScript untuk uang sebagai sumber perhitungan final.
- Gunakan PostgreSQL `numeric` dan decimal library di server, atau integer minor units setelah currency scale disepakati.
- Simpan price, quantity, line amount, subtotal, tax, shipping, DP, total dengan presisi yang konsisten.
- Tentukan aturan pembulatan berdasarkan mata uang dan kebijakan bisnis.
- Tampilkan angka dengan locale yang dipilih, tetapi jangan mengubah nilai tersimpan hanya karena format tampilan.
- Quantity bisa berupa integer atau desimal; perlu konfirmasi berdasarkan barang yang dijual.

## 6. Currency — PENDING DECISION
Workbook menampilkan format `$` pada beberapa sel, namun tidak mencantumkan kode ISO currency atau penjelasan mata uang. Jangan menyimpulkan USD hanya dari simbol `$`, dan jangan otomatis mengganti ke IDR tanpa keputusan.

Keputusan:
- Currency default (misalnya IDR atau USD).
- Apakah satu invoice hanya boleh satu mata uang?
- Apakah multi-currency diperlukan?
- Jumlah digit desimal.
- Format pemisah ribuan/desimal.
- Apakah simbol atau kode mata uang dicetak.

## 7. Invoice numbering — PENDING DECISION
Tentukan:
- Prefix (contoh VPS atau INV).
- Pola nomor (contoh `VPS-YYYY-0001`).
- Reset sequence setiap tahun atau berlanjut.
- Apakah nomor diberikan saat draft dibuat atau saat invoice diterbitkan.
- Apakah nomor invoice yang dibatalkan tetap digunakan (rekomendasi: jangan digunakan ulang).
- Apakah nomor manual diperbolehkan.

Nomor harus unik di database dan dihasilkan secara atomik.

## 8. Status dan lifecycle — PENDING DECISION
Status kandidat:
- `draft`: belum final.
- `issued`: sudah diterbitkan.
- `paid`: sudah dibayar penuh.
- `cancelled`: dibatalkan.

Konfirmasi apakah status ini diperlukan dan apakah partial payment termasuk scope. Jangan menambahkan payment tracking kompleks tanpa persetujuan.

## 9. Data historis dan snapshot
Saat invoice disimpan, snapshot:
- company name/address/phone;
- customer ID/name/address/phone;
- payment information;
- item description/price/quantity;
- currency;
- tax and totals.
Perubahan master customer atau company tidak boleh mengubah invoice lama.

## 10. Validasi
- Invoice date wajib.
- Customer name wajib (jika manual customer diizinkan).
- Minimal satu item valid.
- Description wajib untuk setiap item tersimpan.
- Price dan quantity harus angka valid dan tidak negatif.
- Amount dihitung sistem.
- Tax rate tidak negatif dan mengikuti format yang disepakati.
- Shipping/DP mengikuti aturan final.
- Total dihitung ulang server-side.
- Tolak nilai `NaN`, Infinity, string numerik malformed, dan manipulasi total dari client.

## 11. Test cases minimum
1. Satu item: 472 × 200000 = 94400000.
2. Dua item contoh workbook: subtotal 127000000.
3. Item kosong tidak masuk subtotal.
4. Price nol jika diizinkan.
5. Quantity nol/negatif sesuai validasi yang disepakati.
6. Tax rate 0 menghasilkan tax 0.
7. Tax rate non-zero sesuai aturan konversi dan pembulatan.
8. Shipping nol dan non-zero.
9. DP nol dan non-zero sesuai keputusan.
10. Banyak item dan item pada halaman cetak berikutnya.
11. Simpan bersamaan oleh dua user tidak menghasilkan invoice number duplikat.
12. Nilai total yang dimanipulasi dari browser ditolak/diabaikan dan dihitung ulang.
