import Image from 'next/image'
type InvoicePrintItem = {
  id: string
  line_number: number
  description: string
  unit: string | null
  quantity: number
  unit_price: number
  line_amount: number
}

type InvoicePrintData = {
  invoice_number: string | null
  invoice_date: string
  company_name: string
  company_address: string | null
  company_phone: string | null
  customer_name: string
  customer_address: string | null
  customer_phone: string | null
  other_comments: string | null
  payment_payee_name: string | null
  payment_bank_name: string | null
  payment_account_number: string | null
  payment_instructions: string | null
  tax_rate: number
  subtotal: number
  tax_amount: number
  shipping_amount: number
  other_dp_amount: number
  total: number
  company_invoice_footer: string | null
}

type InvoicePrintLayoutProps = {
  invoice: InvoicePrintData
  items: InvoicePrintItem[]
  logoUrl: string | null
  logoEnabled: boolean
}

function currency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

function number(value: number) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 4,
  }).format(value)
}

function date(value: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

export default function InvoicePrintLayout({
  invoice,
  items,
  logoUrl,
  logoEnabled,
}: InvoicePrintLayoutProps) {
  const balance = Number(invoice.total) - Number(invoice.other_dp_amount)

  return (
    <div className="invoice-print-sheet">
      {/* Header perusahaan dan informasi invoice */}
      <div className="invoice-print-header">
                        <div className="invoice-company-block">
          {logoEnabled && logoUrl && (
            <Image
              src={logoUrl}
              alt="Logo perusahaan"
              width={150}
              height={150}
              unoptimized
              className="invoice-company-logo"
            />
          )}

          

          <div className="invoice-company-details">
            <h1 className="invoice-company-name">
              {invoice.company_name}
            </h1>

            <p>{invoice.company_address || '-'}</p>
            <p>Phone: {invoice.company_phone || '-'}</p>
          </div>
        </div>

        <div className="invoice-title-area">
          <h2>INVOICE</h2>

          <table className="invoice-meta-table">
            <tbody>
              <tr>
                <th>DATE:</th>
                <td>{date(invoice.invoice_date)}</td>
              </tr>
              <tr>
                <th>INVOICE #:</th>
                <td>{invoice.invoice_number || 'DRAFT'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Informasi customer */}
      <section className="invoice-bill-to">
        <h3>BILL TO</h3>

        <strong>{invoice.customer_name}</strong>
        <p>{invoice.customer_address || '-'}</p>
        <p>{invoice.customer_phone || '-'}</p>
      </section>

      {/* Tabel barang */}
      <section className="invoice-items-section">
        <table className="invoice-items-table">
          <thead>
            <tr>
              <th>DESCRIPTION</th>
              <th>PRICE</th>
              <th>QUANTITY</th>
              <th>AMOUNT</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.description}</td>
                <td className="text-right">
                  {currency(Number(item.unit_price))}
                </td>
                <td className="text-right">
                  {number(Number(item.quantity))} {item.unit || ''}
                </td>
                <td className="text-right">
                  {currency(Number(item.line_amount))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Catatan dan ringkasan pembayaran */}
      <section className="invoice-bottom-section">
        <div className="invoice-comments">
          <h3>OTHER COMMENTS</h3>
          <p>{invoice.other_comments || '-'}</p>
        </div>

        <div className="invoice-summary">
          <div>
            <span>Subtotal</span>
            <strong>{currency(Number(invoice.subtotal))}</strong>
          </div>

          <div>
            <span>Shipping</span>
            <strong>{currency(Number(invoice.shipping_amount))}</strong>
          </div>

          <div>
            <span>Tax rate ({number(Number(invoice.tax_rate))}%)</span>
            <strong>{currency(Number(invoice.tax_amount))}</strong>
          </div>

          <div>
            <span>Other (DP)</span>
            <strong>{currency(Number(invoice.other_dp_amount))}</strong>
          </div>

          <div className="invoice-total-row">
            <span>TOTAL DUE</span>
            <strong>{currency(Number(invoice.total))}</strong>
          </div>

          <div className="invoice-balance-row">
            <span>BALANCE</span>
            <strong>{currency(balance)}</strong>
          </div>
        </div>
      </section>

      {/* Informasi rekening */}
      {(invoice.payment_payee_name ||
        invoice.payment_bank_name ||
        invoice.payment_account_number ||
        invoice.payment_instructions) && (
        <section className="invoice-payment-info">
          <p>Make all payments payable to</p>

          {invoice.payment_payee_name && (
            <strong>{invoice.payment_payee_name}</strong>
          )}

          {invoice.payment_bank_name && (
            <p>{invoice.payment_bank_name}</p>
          )}

          {invoice.payment_account_number && (
            <p>{invoice.payment_account_number}</p>
          )}

          {invoice.payment_instructions && (
            <p>{invoice.payment_instructions}</p>
          )}
        </section>
      )}

      {/* Footer */}
      <footer className="invoice-print-footer">
        <strong>
          {invoice.company_invoice_footer ||
            'Thank You For Your Business!'}
        </strong>
      </footer>
    </div>
  )
}
