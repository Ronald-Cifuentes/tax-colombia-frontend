import { normalizeInvoiceTotals } from './totals'
import { toWire } from '../../api-client'

describe('normalizeInvoiceTotals', () => {
  it('recomputes taxes, allowances and payable amount', () => {
    const invoice: Record<string, unknown> = toWire({
      allowanceCharges: [
        toWire({ chargeIndicator: true, amount: '5' }),
        toWire({ chargeIndicator: false }),
      ],
      legalMonetaryTotals: toWire({ prePaidAmount: '10' }),
      invoiceLines: [
        toWire({
          lineExtensionAmount: '100.004',
          taxTotals: [toWire({ taxId: 1, percent: '19', taxAmount: '19' })],
          allowanceCharges: [
            toWire({ chargeIndicator: false, amount: '2' }),
            toWire({ chargeIndicator: true }),
          ],
        }),
        toWire({
          lineExtensionAmount: '50',
          taxTotals: [{ taxId: 1, Percent: 19, taxableAmount: '50' }],
        }),
        toWire({ lineExtensionAmount: '20', taxTotals: [{ percent: '0' }] }),
        toWire({ lineExtensionAmount: undefined }),
        toWire({
          lineExtensionAmount: 0,
          taxTotals: [toWire({ taxId: 2, percent: '5' }), toWire({ taxId: 3 })],
        }),
      ],
    })

    const notes = normalizeInvoiceTotals(invoice)

    expect(invoice.tax_totals).toEqual([
      toWire({ taxId: 1, taxAmount: 19, taxableAmount: 150, percent: '19' }),
      toWire({ taxId: 0, taxAmount: 0, taxableAmount: 20, percent: '0' }),
      toWire({ taxId: 2, taxAmount: 0, taxableAmount: 0, percent: '5' }),
      toWire({ taxId: 3, taxAmount: 0, taxableAmount: 0, percent: '0' }),
    ])
    expect(invoice.legal_monetary_totals).toEqual(
      toWire({
        lineExtensionAmount: 170,
        taxExclusiveAmount: 170,
        taxInclusiveAmount: 189,
        allowanceTotalAmount: 2,
        chargeTotalAmount: 5,
        prePaidAmount: 10,
        payableAmount: 182,
      })
    )
    expect(notes).toEqual([
      'line_extension_sum=170',
      'tax_exclusive=170',
      'tax_total=19',
      'payable=182',
    ])
  })

  it('uses the line sum when there are no taxes', () => {
    const invoice: Record<string, unknown> = toWire({
      invoiceLines: [toWire({ lineExtensionAmount: 10 })],
      legalMonetaryTotalsPrePaidAmount: '1',
    })

    normalizeInvoiceTotals(invoice)

    expect(invoice.legal_monetary_totals).toMatchObject(
      toWire({ taxExclusiveAmount: 0, taxInclusiveAmount: 10, prePaidAmount: 1, payableAmount: 9 })
    )
  })

  it('accepts invoices without lines', () => {
    const invoice: Record<string, unknown> = {}

    expect(normalizeInvoiceTotals(invoice)).toEqual([
      'line_extension_sum=0',
      'tax_exclusive=0',
      'tax_total=0',
      'payable=0',
    ])
  })
})
