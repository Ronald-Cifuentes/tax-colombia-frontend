import {
  cellText,
  formatDate,
  formatDecimal,
  formatTime,
  isTrue,
  textOrNull,
  toInteger,
  toNumberOrNull,
  tryParseJson,
} from './values'
import { toWire } from '../../api-client'

type Row = Record<string, unknown>

type Json = Record<string, unknown>

const PAYMENT_METHOD_CREDIT = 10

const STANDARD_ITEM_IDENTIFICATION = 4

const COLOMBIA_OFFSET_MILLISECONDS = 5 * 60 * 60 * 1000

function rounded(value: number): number {
  return Number(value.toFixed(2))
}

function invoiceKey(row: Row): string {
  return row.number === undefined || row.number === null ? '' : cellText(row.number).trim()
}

function groupRows(rows: readonly Row[]): Map<string, Row[]> {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    const key = invoiceKey(row)
    if (key) groups.set(key, [...(groups.get(key) ?? []), row])
  }
  return groups
}

function salesLine(row: Row): Json {
  return toWire({
    unitMeasureId: toInteger(row.line_unit_measure_id),
    invoicedQuantity: cellText(row.line_invoiced_quantity),
    lineExtensionAmount: formatDecimal(row.line_extension_amount),
    freeOfChargeIndicator: false,
    allowanceCharges: [
      toWire({
        chargeIndicator: false,
        allowanceChargeReason: 'DESCUENTO GENERAL',
        amount: formatDecimal(row.discount_amount),
        baseAmount: formatDecimal(row.line_extension_amount),
      }),
    ],
    taxTotals: [
      toWire({
        taxId: toInteger(row.line_tax_tax_id),
        taxAmount: formatDecimal(row.line_tax_tax_amount),
        taxableAmount: formatDecimal(row.line_tax_taxable_amount),
        percent: cellText(row.line_tax_percent),
      }),
    ],
    description: row.line_description,
    notes: row.line_notes ?? '',
    code: row.line_code === undefined || row.line_code === null ? null : cellText(row.line_code),
    typeItemIdentificationId: toInteger(row.line_type_item_identification_id),
    priceAmount: formatDecimal(row.line_price_amount),
    baseQuantity: cellText(row.line_base_quantity),
  })
}

export function salesInvoices(rows: readonly Row[], now: Date): Json[] {
  return [...groupRows(rows)].map(([, group]) => {
    const header = group[0]
    const lines = group.map(salesLine)
    const totals = group.reduce<{ lines: number; taxes: number }>(
      (sum, row) => ({
        lines: sum.lines + Number(formatDecimal(row.line_extension_amount)),
        taxes: sum.taxes + Number(formatDecimal(row.line_tax_tax_amount)),
      }),
      { lines: 0, taxes: 0 }
    )
    return toWire({
      number: toInteger(header.number),
      typeDocumentId: toInteger(header.type_document_id),
      date: formatDate(header.date),
      time: now.toTimeString().split(' ')[0],
      resolutionNumber: header.resolution_number,
      prefix: header.prefix,
      notes: header.notes ?? '',
      disableConfirmationText: true,
      establishmentName: header.establishment_name,
      establishmentAddress: header.establishment_address,
      establishmentPhone: textOrNull(header.establishment_phone) ?? '',
      establishmentMunicipality: toInteger(header.establishment_municipality),
      establishmentEmail: header.establishment_email,
      sendmail: true,
      sendmailtome: true,
      seze: '2021-2017',
      headNote: header.head_note ?? '',
      footNote: header.foot_note ?? '',
      customer: toWire({
        identificationNumber: toInteger(header.customer_identification_number),
        dv: toInteger(header.customer_dv),
        name: header.customer_name,
        phone: textOrNull(header.customer_phone) ?? '',
        address: header.customer_address,
        email: header.customer_email,
        merchantRegistration: header.customer_merchant_registration ?? '0000000-00',
        typeDocumentIdentificationId: toInteger(header.customer_type_document_identification_id),
        typeOrganizationId: toInteger(header.customer_type_organization_id),
        typeLiabilityId: toInteger(header.customer_type_liability_id),
        municipalityId: toInteger(header.customer_municipality_id),
        typeRegimeId: toInteger(header.customer_type_regime_id),
      }),
      paymentForm: toWire({
        paymentFormId: toInteger(header.payment_form_id),
        paymentMethodId: PAYMENT_METHOD_CREDIT,
        paymentDueDate: formatDate(header.payment_due_date),
        durationMeasure: textOrNull(header.duration_measure) ?? '0',
      }),
      legalMonetaryTotals: toWire({
        lineExtensionAmount: formatDecimal(totals.lines),
        taxExclusiveAmount: formatDecimal(totals.lines),
        taxInclusiveAmount: formatDecimal(totals.lines + totals.taxes),
        allowanceTotalAmount: formatDecimal(0),
        payableAmount: formatDecimal(totals.lines + totals.taxes),
      }),
      taxTotals: [
        toWire({
          taxId: 1,
          taxAmount: formatDecimal(totals.taxes),
          percent: '19',
          taxableAmount: formatDecimal(totals.lines),
        }),
      ],
      invoiceLines: lines,
    })
  })
}

function listedLines(listed: readonly Json[]): Json[] {
  return listed.map((line: Json) => ({
    ...line,
    ...(line.code === undefined || line.code === null ? {} : { code: cellText(line.code) }),
  }))
}

function lineAllowances(row: Row): Json {
  if (
    !row.invoice_lines_allowance_charges_amount &&
    !row.invoice_lines_allowance_charges_base_amount
  )
    return {}
  return toWire({
    allowanceCharges: [
      toWire({
        chargeIndicator: isTrue(row.invoice_lines_allowance_charges_charge_indicator),
        allowanceChargeReason: row.invoice_lines_allowance_charges_allowance_charge_reason ?? null,
        amount: toNumberOrNull(row.invoice_lines_allowance_charges_amount) ?? 0,
        baseAmount: toNumberOrNull(row.invoice_lines_allowance_charges_base_amount) ?? 0,
      }),
    ],
  })
}

function lineTaxes(row: Row): Json {
  if (!row.invoice_lines_tax_totals_tax_id && !row.invoice_lines_tax_totals_tax_amount) return {}
  return toWire({
    taxTotals: [
      toWire({
        taxId: row.invoice_lines_tax_totals_tax_id ?? null,
        taxAmount: toNumberOrNull(row.invoice_lines_tax_totals_tax_amount) ?? 0,
        taxableAmount:
          toNumberOrNull(row.invoice_lines_tax_totals_taxable_amount) ??
          Number(row.invoice_lines_line_extension_amount ?? 0),
        percent: toNumberOrNull(row.invoice_lines_tax_totals_percent),
      }),
    ],
  })
}

function columnLine(row: Row): Json {
  return toWire({
    unitMeasureId: toInteger(row.invoice_lines_unit_measure_id),
    invoicedQuantity: toNumberOrNull(row.invoice_lines_invoiced_quantity),
    lineExtensionAmount: toNumberOrNull(row.invoice_lines_line_extension_amount) ?? 0,
    freeOfChargeIndicator: isTrue(row.invoice_lines_free_of_charge_indicator),
    description: row.invoice_lines_description ?? null,
    notes: row.invoice_lines_notes ?? null,
    code: textOrNull(row.invoice_lines_code),
    typeItemIdentificationId:
      toInteger(row.invoice_lines_type_item_identification_id) ?? STANDARD_ITEM_IDENTIFICATION,
    priceAmount: toNumberOrNull(row.invoice_lines_price_amount),
    baseQuantity: toNumberOrNull(row.invoice_lines_base_quantity),
    ...lineAllowances(row),
    ...lineTaxes(row),
  })
}

function healthLines(row: Row): Json[] {
  const listed = tryParseJson(row.invoice_lines)
  if (Array.isArray(listed) && listed.length > 0) return listedLines(listed as Json[])
  return row.invoice_lines_description || row.invoice_lines_code ? [columnLine(row)] : []
}

const USER_FIELDS = [
  'provider_code',
  'identification_number',
  'surname',
  'second_surname',
  'first_name',
  'middle_name',
  'autorization_numbers',
  'mipres',
  'mipres_delivery',
  'contract_number',
  'policy_number',
  'co_payment',
  'moderating_fee',
  'recovery_fee',
  'shared_payment',
]

const USER_ID_FIELDS = [
  'health_type_document_identification_id',
  'health_type_user_id',
  'health_contracting_payment_method_id',
  'health_coverage_id',
]

function healthUser(row: Row): Json | null {
  const prefix = 'health_fields_users_info_'
  if (
    !row[`${prefix}identification_number`] &&
    !row[`${prefix}surname`] &&
    !row[`${prefix}first_name`]
  )
    return null
  return Object.fromEntries([
    ...USER_FIELDS.map(field => [field, row[`${prefix}${field}`] ?? null]),
    ...USER_ID_FIELDS.map(field => [field, toInteger(row[`${prefix}${field}`])]),
  ])
}

function lineTotals(lines: readonly Json[]): { lines: number; taxes: number } {
  return lines.reduce<{ lines: number; taxes: number }>(
    (sum, line) => {
      const taxes = line.tax_totals as Json[] | undefined
      return {
        lines: sum.lines + Number(line.line_extension_amount ?? 0),
        taxes: sum.taxes + Number(taxes?.[0]?.tax_amount ?? 0),
      }
    },
    { lines: 0, taxes: 0 }
  )
}

function healthPaymentForm(row: Row): Json {
  return {
    ...(tryParseJson(row.payment_form) as Json | null),
    ...(row.payment_form_payment_form_id
      ? toWire({ paymentFormId: toInteger(row.payment_form_payment_form_id) })
      : {}),
    ...(row.payment_form_payment_method_id
      ? toWire({ paymentMethodId: toInteger(row.payment_form_payment_method_id) })
      : {}),
    ...(row.payment_form_payment_due_date
      ? toWire({ paymentDueDate: formatDate(row.payment_form_payment_due_date) })
      : {}),
    ...(row.payment_form_duration_measure
      ? toWire({ durationMeasure: row.payment_form_duration_measure })
      : {}),
  }
}

function digits(value: unknown): string | null {
  return value ? cellText(value).replaceAll(/\D/g, '') : null
}

function healthCustomer(row: Row): unknown {
  return (
    tryParseJson(row.customer) ??
    toWire({
      identificationNumber: digits(row.customer_identification_number),
      dv: digits(row.customer_dv),
      name: row.customer_name ? cellText(row.customer_name).trim().toUpperCase() : null,
      phone: digits(row.customer_phone),
      address: row.customer_address ?? null,
      email: row.customer_email ?? null,
      merchantRegistration: row.merchant_registration ?? row.customer_merchant_registration ?? null,
      typeDocumentIdentificationId: toInteger(row.customer_type_document_identification_id),
      typeOrganizationId: toInteger(row.customer_type_organization_id),
      typeLiabilityId: toInteger(row.customer_type_liability_id),
      municipalityId: toInteger(row.customer_municipality_id),
      typeRegimeId: toInteger(row.customer_type_regime_id),
    })
  )
}

function healthFields(row: Row): Json {
  const fields: Json = { ...(tryParseJson(row.health_fields) as Json | null) }
  for (const name of [
    'invoice_period_start_date',
    'invoice_period_end_date',
    'health_type_operation_id',
    'print_users_info_to_pdf',
  ]) {
    if (row[`health_fields_${name}`]) fields[name] = row[`health_fields_${name}`]
  }
  const user = healthUser(row)
  const listed = Array.isArray(fields.users_info) ? (fields.users_info as Json[]) : []
  return toWire({
    invoicePeriodStartDate: formatDate(fields.invoice_period_start_date),
    invoicePeriodEndDate: formatDate(fields.invoice_period_end_date),
    healthTypeOperationId:
      toInteger(fields.health_type_operation_id) ?? toInteger(row.health_type_operation_id),
    printUsersInfoToPdf: isTrue(fields.print_users_info_to_pdf),
    usersInfo: user ? [...listed, user] : listed,
  })
}

export function healthInvoices(rows: readonly Row[], now: Date): Json[] {
  return [...groupRows(rows)].map(([number, group]) => {
    const header = group[0]
    const lines = group.flatMap(healthLines)
    const totals = lineTotals(lines)
    const listedTotals = (tryParseJson(header.legal_monetary_totals) as Json | null) ?? {}
    return toWire({
      number: Number(number),
      typeDocumentId: toInteger(header.type_document_id),
      date: formatDate(header.date),
      time:
        formatTime(header.time) ??
        new Date(now.getTime() - COLOMBIA_OFFSET_MILLISECONDS).toTimeString().split(' ')[0],
      resolutionNumber: header.resolution_number ?? header.resolution,
      prefix: header.prefix,
      establishmentName: header.establishment_name,
      establishmentAddress: header.establishment_address,
      establishmentPhone: textOrNull(header.establishment_phone) ?? '',
      establishmentMunicipality: toInteger(header.establishment_municipality),
      establishmentEmail: header.establishment_email,
      sendmail: isTrue(header.sendmail),
      seze: header.seze ?? null,
      healthFields: healthFields(header),
      customer: healthCustomer(header),
      paymentForm: healthPaymentForm(header),
      prepaidPayment: tryParseJson(header.prepaid_payment),
      allowanceCharges: tryParseJson(header.allowance_charges) ?? [],
      legalMonetaryTotals:
        Object.keys(listedTotals).length > 0
          ? listedTotals
          : toWire({
              lineExtensionAmount: rounded(totals.lines),
              taxExclusiveAmount: rounded(totals.lines),
              taxInclusiveAmount: rounded(totals.lines + totals.taxes),
              allowanceTotalAmount: 0,
              payableAmount: rounded(totals.lines + totals.taxes),
            }),
      taxTotals: tryParseJson(header.tax_totals) ?? [
        toWire({
          taxId: 1,
          taxAmount: rounded(totals.taxes),
          percent: '19',
          taxableAmount: rounded(totals.lines),
        }),
      ],
      invoiceLines: lines,
    })
  })
}
