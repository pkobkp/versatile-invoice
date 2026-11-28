# DATABASE DESIGN — Versatile Invoice

**Status:** Rancangan konseptual; SQL migration final dibuat pada milestone database setelah keputusan bisnis disetujui.

## 1. Prinsip desain
- PostgreSQL di Supabase.
- Satu organisasi pada versi pertama.
- Data invoice harus menjadi snapshot historis.
- Nomor invoice unik dan dibuat atomik.
- Uang tidak menggunakan `float`/`real`/JavaScript floating-point sebagai sumber kebenaran.
- RLS wajib untuk tabel bisnis.
- Foreign key, check constraint, unique constraint, dan index digunakan untuk menjaga integritas.

## 2. Entitas

### 2.1 `profiles`
Satu baris per user Supabase Auth.

Kolom:
- `id uuid primary key references auth.users(id) on delete cascade`
- `full_name text`
- `role text not null check (role in ('admin','staff'))`
- `is_active boolean not null default true`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Catatan: user tidak boleh dapat menaikkan role dirinya sendiri. Perubahan role hanya oleh Admin melalui operasi server yang aman atau dashboard admin tepercaya.

### 2.2 `company_settings`
Pengaturan perusahaan dan default invoice.

Kolom yang disarankan:
- `id uuid primary key`
- `company_name text not null`
- `address text`
- `phone text`
- `logo_path text`
- `default_currency_code text` — PENDING DECISION
- `timezone text` — PENDING DECISION
- `invoice_prefix text` — PENDING DECISION
- `payment_payee_name text`
- `payment_bank_name text`
- `payment_account_number text`
- `payment_instructions text`
- `default_comments text`
- `created_at timestamptz`
- `updated_at timestamptz`
- `updated_by uuid references profiles(id)`

Versi awal dapat membatasi satu record settings melalui constraint/aturan aplikasi.

### 2.3 `customers`
Master customer.

Kolom:
- `id uuid primary key default gen_random_uuid()`
- `customer_code text` — nullable sampai format diputuskan
- `name text not null`
- `address text`
- `phone text`
- `email text`
- `notes text`
- `is_active boolean not null default true`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- `created_by uuid references profiles(id)`
- `updated_by uuid references profiles(id)`

Constraint:
- Unique customer_code jika tidak null (gunakan partial unique index).
- Index pada `name`, `customer_code`, dan `phone` sesuai pola pencarian.

### 2.4 `invoice_sequences`
Pengelola nomor invoice. Harus diakses melalui database function/transaction yang atomik.

Kolom konseptual:
- `id uuid primary key default gen_random_uuid()`
- `sequence_scope text not null` — misalnya tahun; bentuk final mengikuti keputusan reset.
- `last_number bigint not null`
- `updated_at timestamptz not null default now()`
- Unique constraint pada `sequence_scope`.

Pembuatan nomor harus memakai row lock (`SELECT ... FOR UPDATE`) atau mekanisme atomik setara dalam PostgreSQL function. Jangan membuat nomor hanya dengan `MAX(invoice_number)+1` di browser/server tanpa lock.

### 2.5 `invoices`
Header invoice dan snapshot.

Kolom:
- `id uuid primary key default gen_random_uuid()`
- `invoice_number text not null unique`
- `sequence_number bigint` — bila diperlukan
- `invoice_date date not null`
- `status text not null` — kandidat: `draft`, `issued`, `paid`, `cancelled`; status final PENDING DECISION
- `currency_code text not null` — PENDING DECISION
- `customer_id uuid references customers(id) on delete set null`
- `customer_code_snapshot text`
- `customer_name_snapshot text not null`
- `customer_address_snapshot text`
- `customer_phone_snapshot text`
- `company_name_snapshot text not null`
- `company_address_snapshot text`
- `company_phone_snapshot text`
- `payment_payee_snapshot text`
- `payment_bank_snapshot text`
- `payment_account_snapshot text`
- `payment_instructions_snapshot text`
- `subtotal numeric(20,4) not null default 0`
- `shipping_amount numeric(20,4) not null default 0`
- `tax_rate numeric(9,6) not null default 0`
- `tax_amount numeric(20,4) not null default 0`
- `other_dp_amount numeric(20,4) not null default 0`
- `other_dp_type text` — PENDING DECISION; misalnya deduction/addition/other
- `total_amount numeric(20,4) not null default 0`
- `other_comments text`
- `issued_at timestamptz`
- `paid_at timestamptz`
- `cancelled_at timestamptz`
- `created_by uuid not null references profiles(id)`
- `updated_by uuid references profiles(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Check constraints yang disarankan:
- Nominal tidak negatif kecuali keputusan bisnis secara eksplisit mengizinkan.
- `tax_rate >= 0`.
- Status dibatasi pada enum/check constraint yang disepakati.
- `total_amount` dihitung ulang di server/database; jangan menerima total dari browser sebagai sumber tepercaya.

Index:
- unique `invoice_number`
- `invoice_date`
- `status`
- `customer_id`
- `created_by`
- gabungan tanggal/status jika diperlukan untuk history.

### 2.6 `invoice_items`
Baris item invoice.

Kolom:
- `id uuid primary key default gen_random_uuid()`
- `invoice_id uuid not null references invoices(id) on delete cascade`
- `line_number integer not null`
- `description text not null`
- `unit_price numeric(20,4) not null`
- `quantity numeric(20,4) not null`
- `line_amount numeric(20,4) not null`
- `created_at timestamptz not null default now()`

Constraint:
- Unique `(invoice_id, line_number)`.
- `quantity >= 0`; kebijakan apakah nol diperbolehkan ditentukan saat validasi.
- `unit_price >= 0`.
- `line_amount` dihitung ulang dari price × quantity pada trusted server/database.
- Baris kosong tidak disimpan sebagai item.

## 3. Relasi
- `auth.users 1 — 1 profiles`
- `profiles 1 — many invoices` melalui `created_by`
- `customers 1 — many invoices` melalui `customer_id` (nullable jika customer manual diizinkan)
- `invoices 1 — many invoice_items`
- `company_settings` menyimpan konfigurasi perusahaan; nilainya disalin sebagai snapshot ke invoice saat dibuat.
- `invoice_sequences` mengeluarkan nomor unik untuk invoice.

## 4. Diagram relasi (Mermaid)
```mermaid
erDiagram
  PROFILES ||--o{ INVOICES : creates
  CUSTOMERS o|--o{ INVOICES : referenced_by
  INVOICES ||--|{ INVOICE_ITEMS : contains
  COMPANY_SETTINGS ||--o{ INVOICES : snapshot_source
  INVOICE_SEQUENCES ||--o{ INVOICES : numbers
  PROFILES {
    uuid id PK
    text role
    text full_name
  }
  CUSTOMERS {
    uuid id PK
    text customer_code
    text name
    text address
    text phone
  }
  INVOICES {
    uuid id PK
    text invoice_number UK
    date invoice_date
    text status
    numeric subtotal
    numeric total_amount
    uuid created_by FK
  }
  INVOICE_ITEMS {
    uuid id PK
    uuid invoice_id FK
    integer line_number
    text description
    numeric unit_price
    numeric quantity
    numeric line_amount
  }
```

## 5. RLS policy matrix — rancangan awal

| Tabel | Admin | Staff | Catatan |
|---|---|---|---|
| profiles | Baca user; kelola role sesuai kebijakan | Baca profil sendiri | Tidak boleh self-promote |
| company_settings | Baca/tulis | Baca | Write admin only |
| customers | CRUD | Baca/tambah/edit sesuai keputusan | Default staff dapat mengelola customer perlu disetujui |
| invoices | Semua sesuai aturan | Baca semua/buat sesuai keputusan | Shared visibility masih perlu dikonfirmasi |
| invoice_items | Akses mengikuti parent invoice | Akses mengikuti parent invoice | Jangan ada akses item tanpa izin invoice |
| invoice_sequences | Via function tepercaya | Tidak akses langsung | Jangan expose update sequence ke client |

Semua policy harus menggunakan identitas `auth.uid()` dan pengecekan role yang aman. Hindari policy yang memanggil fungsi dengan privilege tidak tepat atau menghasilkan recursive RLS.

## 6. Transaksi penyimpanan invoice
Operasi create/update invoice sebaiknya atomik:
1. Validasi sesi dan izin user.
2. Validasi field header dan items.
3. Ambil nomor invoice secara atomik jika invoice baru.
4. Hitung line amount, subtotal, tax, shipping, DP, total di trusted server/database.
5. Insert/update header dan item dalam satu transaksi.
6. Simpan `created_by`/`updated_by` dari sesi.
7. Return invoice tersimpan.

Jika salah satu langkah gagal, seluruh transaksi dibatalkan.

## 7. Kebijakan histori
- Snapshot customer/company/payment disimpan di invoice.
- Item invoice tidak bergantung pada master product karena aplikasi tidak memiliki product/inventory module.
- Invoice issued/paid sebaiknya tidak diedit tanpa aturan koreksi yang eksplisit.
- Pertimbangkan status cancelled daripada hard delete.
- Audit perubahan penting dapat ditambahkan melalui `invoice_audit_logs` bila Product Owner menyetujui kebutuhan audit; tabel ini bukan syarat minimum versi pertama.

## 8. Migration dan environment
- Simpan migration SQL berurutan dalam `supabase/migrations/`.
- Jangan mengubah database manual tanpa migration yang dicatat.
- Gunakan project Supabase development dan production terpisah bila memungkinkan.
- Simpan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` sebagai environment variable.
- Service role key tidak boleh menggunakan prefix `NEXT_PUBLIC_` dan tidak boleh dikirim ke browser.
- Uji RLS dengan minimal satu Admin dan dua Staff.
