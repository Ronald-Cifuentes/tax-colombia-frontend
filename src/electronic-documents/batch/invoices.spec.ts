import { healthInvoices, salesInvoices } from './invoices'
import { toWire } from '../../api-client'

const NOW = new Date(2026, 0, 5, 7, 8, 9)

const SALES_ROW = toWire({
  number: 10,
  typeDocumentId: '1',
  date: '05/01/2026',
  resolutionNumber: '187',
  prefix: 'SETP',
  notes: 'nota',
  establishmentName: 'Tienda',
  establishmentAddress: 'Calle',
  establishmentPhone: 300,
  establishmentMunicipality: '820',
  establishmentEmail: 't@example.org',
  headNote: 'cabecera',
  footNote: 'pie',
  customerIdentificationNumber: '900765432',
  customerDv: '6',
  customerName: 'CLIENTE',
  customerPhone: 310,
  customerAddress: 'Dir',
  customerEmail: 'c@example.org',
  customerMerchantRegistration: '123',
  customerTypeDocumentIdentificationId: '6',
  customerTypeOrganizationId: '1',
  customerTypeLiabilityId: '14',
  customerMunicipalityId: '820',
  customerTypeRegimeId: '1',
  paymentFormId: '2',
  paymentDueDate: '2026-02-05',
  durationMeasure: '30',
  lineUnitMeasureId: '70',
  lineInvoicedQuantity: 1,
  lineExtensionAmount: '100',
  discountAmount: '0',
  lineTaxTaxId: '1',
  lineTaxTaxAmount: '19',
  lineTaxTaxableAmount: '100',
  lineTaxPercent: 19,
  lineDescription: 'Producto',
  lineNotes: 'n',
  lineCode: 1,
  lineTypeItemIdentificationId: '4',
  linePriceAmount: '100',
  lineBaseQuantity: 1,
})

describe('salesInvoices', () => {
  it('groups rows by number into invoices with totals', () => {
    const second = toWire({
      ...SALES_ROW,
      lineCode: null,
      lineNotes: undefined,
      lineExtensionAmount: '50',
      lineTaxTaxAmount: '9.5',
    })
    const minimal = toWire({
      number: ' 11 ',
      lineTaxPercent: 0,
      lineInvoicedQuantity: 1,
      lineBaseQuantity: 1,
    })

    const [invoice, other] = salesInvoices([SALES_ROW, second, { number: null }, minimal], NOW)

    expect(invoice).toMatchObject(
      toWire({
        number: 10,
        date: '2026-01-05',
        time: '07:08:09',
        notes: 'nota',
        establishmentPhone: '300',
        customer: toWire({
          identificationNumber: 900765432,
          phone: '310',
          merchantRegistration: '123',
        }),
        paymentForm: toWire({ paymentFormId: 2, paymentMethodId: 10, durationMeasure: '30' }),
        legalMonetaryTotals: toWire({
          lineExtensionAmount: '150.00',
          taxInclusiveAmount: '178.50',
          payableAmount: '178.50',
        }),
        taxTotals: [
          toWire({ taxId: 1, taxAmount: '28.50', percent: '19', taxableAmount: '150.00' }),
        ],
      })
    )
    expect(invoice.invoice_lines).toEqual([
      expect.objectContaining(toWire({ code: '1', notes: 'n', lineExtensionAmount: '100.00' })),
      expect.objectContaining({ code: null, notes: '' }),
    ])
    expect(other).toMatchObject(
      toWire({
        number: 11,
        notes: '',
        headNote: '',
        footNote: '',
        establishmentPhone: '',
        customer: toWire({ phone: '', merchantRegistration: '0000000-00' }),
        paymentForm: toWire({ durationMeasure: '0' }),
      })
    )
  })
})

describe('healthInvoices', () => {
  it('reads lines, users and payment details from columns', () => {
    const [invoice] = healthInvoices(
      [
        toWire({
          number: '20',
          typeDocumentId: '1',
          date: 46027,
          time: '10:15',
          resolution: '187',
          prefix: 'SETP',
          establishmentPhone: null,
          sendmail: 'TRUE',
          customerIdentificationNumber: '900.765.432',
          customerDv: '6',
          customerName: ' cliente demo ',
          customerPhone: '(310) 555',
          merchantRegistration: 'MR',
          healthTypeOperationId: '2',
          healthFieldsInvoicePeriodStartDate: '01/01/2026',
          healthFieldsUsersInfoFirstName: 'Ana',
          healthFieldsUsersInfoHealthTypeUserId: '3',
          paymentFormPaymentFormId: '1',
          paymentFormPaymentMethodId: '10',
          paymentFormPaymentDueDate: '2026-02-01',
          paymentFormDurationMeasure: '0',
          invoiceLinesDescription: 'Consulta',
          invoiceLinesLineExtensionAmount: '100',
          invoiceLinesInvoicedQuantity: '1',
          invoiceLinesFreeOfChargeIndicator: 'false',
          invoiceLinesAllowanceChargesAmount: '5',
          invoiceLinesAllowanceChargesChargeIndicator: 'true',
          invoiceLinesTaxTotalsTaxId: 1,
          invoiceLinesTaxTotalsTaxAmount: '19',
          invoiceLinesTaxTotalsPercent: '19',
        }),
        toWire({
          number: '20',
          invoiceLinesCode: 'X1',
          invoiceLinesAllowanceChargesBaseAmount: '10',
          invoiceLinesTaxTotalsTaxAmount: '1',
        }),
        { number: '20' },
      ],
      NOW
    )

    expect(invoice).toMatchObject(
      toWire({
        number: 20,
        date: '2026-01-05',
        time: '10:15:00',
        resolutionNumber: '187',
        establishmentPhone: '',
        sendmail: true,
        seze: null,
        prepaidPayment: null,
        allowanceCharges: [],
        customer: toWire({
          identificationNumber: '900765432',
          name: 'CLIENTE DEMO',
          phone: '310555',
          merchantRegistration: 'MR',
          email: null,
        }),
        paymentForm: toWire({
          paymentFormId: 1,
          paymentMethodId: 10,
          paymentDueDate: '2026-02-01',
          durationMeasure: '0',
        }),
        healthFields: toWire({
          invoicePeriodStartDate: '2026-01-01',
          invoicePeriodEndDate: null,
          healthTypeOperationId: 2,
          printUsersInfoToPdf: false,
          usersInfo: [
            expect.objectContaining(
              toWire({
                firstName: 'Ana',
                healthTypeUserId: 3,
                surname: null,
                healthCoverageId: null,
              })
            ),
          ],
        }),
        legalMonetaryTotals: toWire({
          lineExtensionAmount: 100,
          taxInclusiveAmount: 120,
          payableAmount: 120,
        }),
        taxTotals: [toWire({ taxId: 1, taxAmount: 20, percent: '19', taxableAmount: 100 })],
      })
    )
    expect(invoice.invoice_lines).toEqual([
      expect.objectContaining(
        toWire({
          description: 'Consulta',
          typeItemIdentificationId: 4,
          allowanceCharges: [
            toWire({
              chargeIndicator: true,
              allowanceChargeReason: null,
              amount: 5,
              baseAmount: 0,
            }),
          ],
          taxTotals: [toWire({ taxId: 1, taxAmount: 19, taxableAmount: 100, percent: 19 })],
        })
      ),
      expect.objectContaining(
        toWire({
          code: 'X1',
          lineExtensionAmount: 0,
          allowanceCharges: [expect.objectContaining(toWire({ amount: 0, baseAmount: 10 }))],
          taxTotals: [toWire({ taxId: null, taxAmount: 1, taxableAmount: 0, percent: null })],
        })
      ),
    ])
  })

  it('prefers JSON columns when provided', () => {
    const [invoice] = healthInvoices(
      [
        toWire({
          number: 21,
          resolutionNumber: '9',
          seze: '2021-2017',
          customer: '{"name":"JSON"}',
          paymentForm: toWire({ paymentFormId: 2 }),
          healthFields:
            '{"users_info":[{"first_name":"Luis"}],"health_type_operation_id":"1","print_users_info_to_pdf":"true"}',
          prepaidPayment: '{"paid_amount":1}',
          allowanceCharges: '[{"amount":1}]',
          legalMonetaryTotals: '{"payable_amount":5}',
          taxTotals: '[]',
          invoiceLines: '[{"code":7,"line_extension_amount":5},{"description":"sin código"}]',
        }),
      ],
      NOW
    )

    expect(invoice).toMatchObject(
      toWire({
        resolutionNumber: '9',
        time: '02:08:09',
        seze: '2021-2017',
        customer: { name: 'JSON' },
        paymentForm: toWire({ paymentFormId: 2 }),
        prepaidPayment: toWire({ paidAmount: 1 }),
        allowanceCharges: [{ amount: 1 }],
        legalMonetaryTotals: toWire({ payableAmount: 5 }),
        taxTotals: [],
        healthFields: toWire({
          usersInfo: [toWire({ firstName: 'Luis' })],
          healthTypeOperationId: 1,
          printUsersInfoToPdf: true,
        }),
      })
    )
    expect(invoice.invoice_lines).toEqual([
      toWire({ code: '7', lineExtensionAmount: 5 }),
      { description: 'sin código' },
    ])
  })

  it('builds sparse customers and lines', () => {
    const [withTax, bare] = healthInvoices(
      [
        toWire({
          number: 22,
          invoiceLinesDescription: 'Solo',
          invoiceLinesTaxTotalsTaxId: 1,
          customerMerchantRegistration: 'CMR',
        }),
        toWire({ number: 23, invoiceLinesDescription: 'Nada' }),
      ],
      NOW
    )

    expect(withTax.customer).toMatchObject(
      toWire({ identificationNumber: null, name: null, phone: null, merchantRegistration: 'CMR' })
    )
    expect((withTax.invoice_lines as unknown[])[0]).toMatchObject(
      toWire({ taxTotals: [toWire({ taxId: 1, taxAmount: 0, taxableAmount: 0 })] })
    )
    expect((bare.customer as Record<string, unknown>).merchant_registration).toBeNull()
    expect((bare.invoice_lines as Record<string, unknown>[])[0]).not.toHaveProperty(
      'allowance_charges'
    )
    expect((bare.invoice_lines as Record<string, unknown>[])[0]).not.toHaveProperty('tax_totals')
  })

  it('skips rows without number', () => {
    expect(healthInvoices([{ number: '' }], NOW)).toEqual([])
  })
})
