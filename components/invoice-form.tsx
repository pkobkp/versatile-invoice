
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Save,
  ArrowLeft,
  LoaderCircle,
  Plus,
  Trash2,
} from 'lucide-react'

type Customer = {
  id: string
  customer_code: string | null
  name: string
  address: string | null
  phone: string | null
}

type InvoiceItem = {
  description: string
  unit: string
  quantity: string
  unit_price: string
}

type InvoiceFormProps = {
  customers: Customer[]
  defaultComments: string
}

const UNIT_OPTIONS = [
  'Pcs',
  'Unit',
  'Set',
  'Box',
  'Karton',
  'Roll',
  'Kg',
  'Gram',
  'Meter',
  'Cm',
  'Lembar',
  'Pack',
  'Dus',
  'Batang',
  'Lusin',
]

const MAX_ITEMS = 17

const EMPTY_ITEM: InvoiceItem = {
  description: '',
  unit: 'Pcs',
  quantity: '1',
  unit_price: '0',
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 2,
  }).format(value)
}

function roundAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 10000) / 10000
}

export default function InvoiceForm({
  customers,
  defaultComments,
}: InvoiceFormProps) {
  const router = useRouter()

  const [customerId, setCustomerId] = useState('')
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Jakarta',
    })
  )
  const [taxRate, setTaxRate] = useState('0')
  const [shippingAmount, setShippingAmount] = useState('0')
  const [otherDpAmount, setOtherDpAmount] = useState('0')
  const [otherComments, setOtherComments] = useState(defaultComments) 
  const [items, setItems] = useState<InvoiceItem[]>([
    { ...EMPTY_ITEM },
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const selectedCustomer = customers.find(
    (customer) => customer.id === customerId
  )

  const calculations = useMemo(() => {
    const subtotal = roundAmount(
      items.reduce((sum, item) => {
        const quantity = Number(item.quantity)
        const unitPrice = Number(item.unit_price)

        if (
          !Number.isFinite(quantity) ||
          !Number.isFinite(unitPrice)
        ) {
          return sum
        }

        return sum + roundAmount(quantity * unitPrice)
      }, 0)
    )

    const tax = Number(taxRate)
    const shipping = Number(shippingAmount)
    const dp = Number(otherDpAmount)

    const taxAmount =
      Number.isFinite(tax) && tax >= 0
        ? roundAmount(subtotal * tax / 100)
        : 0

    const total =
      subtotal +
      taxAmount +
      (Number.isFinite(shipping) && shipping >= 0
        ? shipping
        : 0)

    return {
      subtotal,
      taxAmount,
      total,
      dp: Number.isFinite(dp) && dp >= 0 ? dp : 0,
      balance: total - (
        Number.isFinite(dp) && dp >= 0 ? dp : 0
      ),
    }
  }, [items, taxRate, shippingAmount, otherDpAmount])

  function updateItem(
    index: number,
    field: keyof InvoiceItem,
    value: string
  ) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    )
  }

  function addItem() {
    if (items.length >= MAX_ITEMS) return

    setItems((current) => [
      ...current,
      { ...EMPTY_ITEM },
    ])
  }

  function removeItem(index: number) {
    if (items.length <= 1) return

    setItems((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    )
  }

  async function handleSaveDraft() {
    setError('')

    if (!customerId) {
      setError('Silakan pilih Customer terlebih dahulu.')
      return
    }

    if (!invoiceDate) {
      setError('Tanggal invoice wajib diisi.')
      return
    }

    const tax = Number(taxRate)
    const shipping = Number(shippingAmount)
    const dp = Number(otherDpAmount)

    if (
      taxRate.trim() === '' ||
      shippingAmount.trim() === '' ||
      otherDpAmount.trim() === '' ||
      !Number.isFinite(tax) ||
      !Number.isFinite(shipping) ||
      !Number.isFinite(dp) ||
      tax < 0 ||
      tax > 100 ||
      shipping < 0 ||
      dp < 0
    ) {
      setError(
        'Pajak harus 0–100%, sedangkan ongkir dan DP tidak boleh negatif.'
      )
      return
    }

    if (items.length < 1 || items.length > MAX_ITEMS) {
      setError('Invoice harus memiliki 1 sampai 17 barang.')
      return
    }

    const validatedItems = []

    for (let index = 0; index < items.length; index++) {
      const item = items[index]
      const quantity = Number(item.quantity)
      const unitPrice = Number(item.unit_price)

      if (!item.description.trim()) {
        setError(`Deskripsi barang baris ${index + 1} wajib diisi.`)
        return
      }

      if (!item.unit) {
        setError(`Satuan barang baris ${index + 1} wajib dipilih.`)
        return
      }

      if (
        item.quantity.trim() === '' ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        setError(`Kuantitas barang baris ${index + 1} harus lebih dari nol.`)
        return
      }

      if (
        item.unit_price.trim() === '' ||
        !Number.isFinite(unitPrice) ||
        unitPrice < 0
      ) {
        setError(`Harga barang baris ${index + 1} tidak valid.`)
        return
      }

      validatedItems.push({
        description: item.description.trim(),
        unit: item.unit,
        quantity,
        unit_price: unitPrice,
      })
    }

    if (dp > calculations.total) {
      setError('DP tidak boleh melebihi total invoice.')
      return
    }

    setLoading(true)

    const supabase = createClient()

    const { data, error: saveError } = await supabase.rpc(
      'create_invoice_draft_with_items',
      {
        p_customer_id: customerId,
        p_invoice_date: invoiceDate,
        p_tax_rate: tax,
        p_shipping_amount: shipping,
        p_other_dp_amount: dp,
        p_other_comments: otherComments.trim() || null,
        p_items: validatedItems,
      }
    )

    if (saveError) {
      setError(saveError.message)
      setLoading(false)
      return
    }

    if (!data) {
      setError('Invoice gagal dibuat. ID invoice tidak ditemukan.')
      setLoading(false)
      return
    }

    router.push('/invoices')
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push('/invoices')}
          className="rounded-lg border border-[#e3eae5] bg-white p-2 text-[#647268] hover:bg-[#f1f5f2]"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-[#17251c]">
            Informasi Invoice
          </h2>
          <p className="text-sm text-[#7b897f]">
            Lengkapi informasi invoice dan barang.
          </p>
        </div>
      </div>

      {/* Customer */}
      <section className="space-y-4 rounded-xl border border-[#e3eae5] bg-white p-5 md:p-6">
        <div>
          <h3 className="font-semibold text-[#17251c]">
            Informasi Customer
          </h3>
          <p className="mt-1 text-xs text-[#7b897f]">
            Pilih Customer dari data master.
          </p>
        </div>

        <div>
          <label
            htmlFor="customer"
            className="mb-2 block text-sm font-medium text-[#46564b]"
          >
            Customer <span className="text-red-500">*</span>
          </label>

          <select
            id="customer"
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            className="w-full rounded-lg border border-[#dce5de] bg-white px-3 py-3 text-sm outline-none focus:border-[#16834a]"
          >
            <option value="">Pilih Customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.customer_code
                  ? `${customer.customer_code} - ${customer.name}`
                  : customer.name}
              </option>
            ))}
          </select>

          {customers.length === 0 && (
            <p className="mt-2 text-xs text-amber-600">
              Belum ada Customer aktif. Tambahkan Customer terlebih dahulu.
            </p>
          )}
        </div>

        {selectedCustomer && (
          <div className="rounded-lg bg-[#f7faf8] p-4">
            <p className="text-sm font-semibold text-[#17251c]">
              {selectedCustomer.name}
            </p>
            <p className="mt-1 text-xs text-[#7b897f]">
              {selectedCustomer.address || 'Alamat belum tersedia'}
            </p>
            <p className="mt-1 text-xs text-[#7b897f]">
              {selectedCustomer.phone || 'Nomor telepon belum tersedia'}
            </p>
          </div>
        )}
      </section>

      {/* Invoice Details */}
      <section className="space-y-4 rounded-xl border border-[#e3eae5] bg-white p-5 md:p-6">
        <h3 className="font-semibold text-[#17251c]">
          Detail Invoice
        </h3>

        <div>
          <label
            htmlFor="invoice-date"
            className="mb-2 block text-sm font-medium text-[#46564b]"
          >
            Tanggal Invoice <span className="text-red-500">*</span>
          </label>
          <input
            id="invoice-date"
            type="date"
            value={invoiceDate}
            onChange={(event) => setInvoiceDate(event.target.value)}
            className="w-full rounded-lg border border-[#dce5de] px-3 py-3 text-sm outline-none focus:border-[#16834a] sm:w-1/2"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tax-rate"
              className="mb-2 block text-sm font-medium text-[#46564b]"
            >
              Pajak (%)
            </label>
            <input
              id="tax-rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={taxRate}
              onChange={(event) => setTaxRate(event.target.value)}
              className="w-full rounded-lg border border-[#dce5de] px-3 py-3 text-sm outline-none focus:border-[#16834a]"
            />
          </div>

          <div>
            <label
              htmlFor="shipping"
              className="mb-2 block text-sm font-medium text-[#46564b]"
            >
              Ongkos Kirim (Rp)
            </label>
            <input
              id="shipping"
              type="number"
              min="0"
              step="1"
              value={shippingAmount}
              onChange={(event) => setShippingAmount(event.target.value)}
              className="w-full rounded-lg border border-[#dce5de] px-3 py-3 text-sm outline-none focus:border-[#16834a]"
            />
          </div>

          <div>
            <label
              htmlFor="other-dp"
              className="mb-2 block text-sm font-medium text-[#46564b]"
            >
              Other (DP) (Rp)
            </label>
            <input
              id="other-dp"
              type="number"
              min="0"
              step="1"
              value={otherDpAmount}
              onChange={(event) => setOtherDpAmount(event.target.value)}
              className="w-full rounded-lg border border-[#dce5de] px-3 py-3 text-sm outline-none focus:border-[#16834a]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="comments"
            className="mb-2 block text-sm font-medium text-[#46564b]"
          >
            Catatan
          </label>
          <textarea
            id="comments"
            rows={3}
            value={otherComments}
            onChange={(event) => setOtherComments(event.target.value)}
            placeholder="Tambahkan catatan untuk invoice..."
            className="w-full rounded-lg border border-[#dce5de] px-3 py-3 text-sm outline-none focus:border-[#16834a]"
          />
        </div>
      </section>

      {/* Invoice Items */}
      <section className="space-y-4 rounded-xl border border-[#e3eae5] bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[#17251c]">
              Detail Barang
            </h3>
            <p className="mt-1 text-xs text-[#7b897f]">
              Masukkan barang yang ditagihkan kepada Customer.
            </p>
          </div>

          <span className="rounded-full bg-[#edf6f0] px-3 py-1 text-xs font-semibold text-[#16834a]">
            {items.length}/{MAX_ITEMS} Barang
          </span>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => {
            const quantity = Number(item.quantity)
            const unitPrice = Number(item.unit_price)

            const lineAmount =
              Number.isFinite(quantity) &&
              Number.isFinite(unitPrice)
                ? roundAmount(quantity * unitPrice)
                : 0

            return (
              <div
                key={index}
                className="rounded-lg border border-[#e3eae5] p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#17251c]">
                    Barang {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={items.length <= 1 || loading}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={14} />
                    Hapus
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`description-${index}`}
                      className="mb-1 block text-xs font-medium text-[#46564b]"
                    >
                      Deskripsi Barang
                    </label>
                    <input
                      id={`description-${index}`}
                      type="text"
                      value={item.description}
                      onChange={(event) =>
                        updateItem(index, 'description', event.target.value)
                      }
                      placeholder="Nama atau deskripsi barang"
                      disabled={loading}
                      className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`unit-${index}`}
                      className="mb-1 block text-xs font-medium text-[#46564b]"
                    >
                      Satuan
                    </label>
                    <select
                      id={`unit-${index}`}
                      value={item.unit}
                      onChange={(event) =>
                        updateItem(index, 'unit', event.target.value)
                      }
                      disabled={loading}
                      className="w-full rounded-lg border border-[#dce5de] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                    >
                      {UNIT_OPTIONS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`quantity-${index}`}
                      className="mb-1 block text-xs font-medium text-[#46564b]"
                    >
                      Kuantitas
                    </label>
                    <input
                      id={`quantity-${index}`}
                      type="number"
                      min="0.0001"
                      step="any"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(index, 'quantity', event.target.value)
                      }
                      disabled={loading}
                      className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`price-${index}`}
                      className="mb-1 block text-xs font-medium text-[#46564b]"
                    >
                      Harga Satuan (Rp)
                    </label>
                    <input
                      id={`price-${index}`}
                      type="number"
                      min="0"
                      step="any"
                      value={item.unit_price}
                      onChange={(event) =>
                        updateItem(index, 'unit_price', event.target.value)
                      }
                      disabled={loading}
                      className="w-full rounded-lg border border-[#dce5de] px-3 py-2.5 text-sm outline-none focus:border-[#16834a]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#46564b]">
                      Jumlah Harga
                    </label>
                    <div className="rounded-lg bg-[#f1f6f2] px-3 py-2.5 text-sm font-semibold text-[#16834a]">
                      {formatRupiah(lineAmount)}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={addItem}
          disabled={items.length >= MAX_ITEMS || loading}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[#16834a] px-4 py-3 text-sm font-semibold text-[#16834a] hover:bg-[#f1f8f3] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={17} />
          Tambah Barang
        </button>
      </section>

      {/* Invoice Summary */}
      <section className="space-y-3 rounded-xl border border-[#e3eae5] bg-white p-5 md:p-6">
        <h3 className="font-semibold text-[#17251c]">
          Ringkasan Pembayaran
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-[#647268]">Subtotal Barang</span>
            <span className="font-medium text-[#17251c]">
              {formatRupiah(calculations.subtotal)}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#647268]">
              Pajak ({taxRate || 0}%)
            </span>
            <span className="font-medium text-[#17251c]">
              {formatRupiah(calculations.taxAmount)}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#647268]">Ongkos Kirim</span>
            <span className="font-medium text-[#17251c]">
              {formatRupiah(
                Number(shippingAmount) >= 0 &&
                Number.isFinite(Number(shippingAmount))
                  ? Number(shippingAmount)
                  : 0
              )}
            </span>
          </div>

          <div className="border-t border-[#e3eae5] pt-3">
            <div className="flex justify-between gap-4">
              <span className="font-semibold text-[#17251c]">
                Total Invoice
              </span>
              <span className="text-lg font-bold text-[#16834a]">
                {formatRupiah(calculations.total)}
              </span>
            </div>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#647268]">Down Payment (DP)</span>
            <span className="font-medium text-[#17251c]">
              {formatRupiah(calculations.dp)}
            </span>
          </div>

          <div className="flex justify-between gap-4 rounded-lg bg-[#f1f6f2] p-3">
            <span className="font-semibold text-[#17251c]">
              Sisa Pembayaran
            </span>
            <span className="font-bold text-[#16834a]">
              {formatRupiah(calculations.balance)}
            </span>
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => router.push('/invoices')}
          disabled={loading}
          className="rounded-lg border border-[#e3eae5] bg-white px-5 py-3 text-sm font-semibold text-[#647268] hover:bg-[#f1f5f2] disabled:opacity-50"
        >
          Batal
        </button>

        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={loading || customers.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16834a] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#116b3c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {loading ? 'Menyimpan...' : 'Simpan Draft'}
        </button>
      </div>
    </div>
  )
}
