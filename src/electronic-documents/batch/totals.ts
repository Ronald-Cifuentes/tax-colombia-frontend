import { toWire } from '../../api-client'
import { cellText } from './values'
type Json = Record<string, unknown>

const PERCENT = 100

function round(value: unknown): number {
  return Number(Number(value || 0).toFixed(2))
}

function pick(source: Json, ...keys: string[]): unknown {
  return keys.map(key => source[key]).find(Boolean)
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? value : []
}

function normalizeLineTaxes(line: Json, lineAmount: number): Json[] {
  return list(line.tax_totals).map(tax => {
    const base = Number(pick(tax, 'taxable_amount', 'taxableAmount') || lineAmount || 0)
    return toWire({
      taxId: pick(tax, 'tax_id', 'taxId'),
      percent: Number(pick(tax, 'percent', 'Percent') || 0),
      taxableAmount: round(base),
      taxAmount: round(
        pick(tax, 'tax_amount', 'taxAmount') || (Number(tax.percent || 0) / PERCENT) * base
      ),
    })
  })
}

interface TaxSum {
  taxId: unknown
  taxAmount: number
  taxableAmount: number
  percent: unknown
}

function normalizeLines(invoice: Json): Json[] {
  return list(invoice.invoice_lines).map(line => {
    const amount = round(line.line_extension_amount)
    const taxes = list(line.tax_totals)
    return {
      ...line,
      ...toWire({ lineExtensionAmount: amount }),
      ...(taxes.length > 0 ? toWire({ taxTotals: normalizeLineTaxes(line, amount) }) : {}),
    }
  })
}

function sumTaxes(lines: readonly Json[]): TaxSum[] {
  const sums = new Map<unknown, TaxSum>()
  for (const tax of lines.flatMap(line => list(line.tax_totals))) {
    const id = tax.tax_id || 0
    const current = sums.get(id) ?? {
      taxId: id,
      taxAmount: 0,
      taxableAmount: 0,
      percent: tax.percent || 0,
    }
    sums.set(id, {
      ...current,
      taxAmount: current.taxAmount + Number(tax.tax_amount || 0),
      taxableAmount: current.taxableAmount + Number(tax.taxable_amount || 0),
    })
  }
  return [...sums.values()].map(sum => ({
    ...sum,
    taxAmount: round(sum.taxAmount),
    taxableAmount: round(sum.taxableAmount),
    percent: cellText(sum.percent || '0'),
  }))
}

function adjustments(
  invoice: Json,
  lines: readonly Json[]
): { allowances: number; charges: number } {
  return [
    ...list(invoice.allowance_charges),
    ...lines.flatMap(line => list(line.allowance_charges)),
  ].reduce<{ allowances: number; charges: number }>(
    (totals, entry) =>
      entry.charge_indicator
        ? { ...totals, charges: totals.charges + Number(entry.amount || 0) }
        : { ...totals, allowances: totals.allowances + Number(entry.amount || 0) },
    { allowances: 0, charges: 0 }
  )
}

export function normalizeInvoiceTotals(invoice: Json): string[] {
  const lines = normalizeLines(invoice)
  const lineSum = lines.reduce((sum, line) => sum + Number(line.line_extension_amount), 0)
  const taxes = sumTaxes(lines)
  const { allowances, charges } = adjustments(invoice, lines)
  const taxExclusive =
    taxes.length === 0 ? 0 : round(taxes.reduce((sum, tax) => sum + tax.taxableAmount, 0))
  const taxTotal = round(taxes.reduce((sum, tax) => sum + tax.taxAmount, 0))
  const previous = (invoice.legal_monetary_totals ?? {}) as Json
  const prePaid = round(previous.pre_paid_amount || invoice.legal_monetary_totals_pre_paid_amount)
  const taxInclusive = taxes.length === 0 ? round(lineSum) : round(taxExclusive + taxTotal)
  const payable = round(taxInclusive - prePaid - allowances + charges)
  Object.assign(
    invoice,
    toWire({
      invoiceLines: lines,
      taxTotals: taxes.map(tax => toWire(tax)),
      legalMonetaryTotals: toWire({
        lineExtensionAmount: round(lineSum),
        taxExclusiveAmount: taxExclusive,
        taxInclusiveAmount: taxInclusive,
        allowanceTotalAmount: round(allowances),
        chargeTotalAmount: round(charges),
        prePaidAmount: prePaid,
        payableAmount: payable,
      }),
    })
  )
  return [
    `line_extension_sum=${round(lineSum)}`,
    `tax_exclusive=${taxExclusive}`,
    `tax_total=${taxTotal}`,
    `payable=${payable}`,
  ]
}
