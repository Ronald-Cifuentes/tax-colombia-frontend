type AnnotatedLine = readonly [code: string, note?: string]

const COMMENT_MARKER = '//'

const pad = (value: number): string => String(value).padStart(2, '0')

const annotate = (lines: readonly AnnotatedLine[]): string =>
  lines
    .map(([code, note]) => (note === undefined ? code : `${code}${COMMENT_MARKER} ${note}`))
    .join('\n')

export function defaultInvoiceJson(now: Date): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  return `{
  "number": 994899975,
  "type_document_id": 1,
  "date": "${date}",
  "time": "${time}",
  "resolution_number": "18760000001",
  "prefix": "SETP",
  "sendmail": false,
  "customer": {
    "identification_number": "900765432",
    "name": "CLIENTE DEMO S.A.S.",
    "email": "ejemplo@example.com"
  },
  "payment_form": {
    "payment_form_id": 2,
    "payment_method_id": 75,
    "payment_due_date": "2026-11-30",
    "duration_measure": "4"
  },
  "legal_monetary_totals": {
    "line_extension_amount": "3000.00",
    "tax_exclusive_amount": "3000.00",
    "tax_inclusive_amount": "3570.00",
    "payable_amount": "3570.00"
  },
  "tax_totals": [
    {
      "tax_id": 1,
      "tax_amount": "570.00",
      "percent": "19",
      "taxable_amount": "3000.00"
    }
  ],
  "invoice_lines": [
    {
      "unit_measure_id": 70,
      "invoiced_quantity": "1",
      "line_extension_amount": "1000.00",
      "free_of_charge_indicator": false,
      "description": "Producto de prueba 1",
      "code": "6455",
      "type_item_identification_id": 4,
      "price_amount": "1000.00",
      "base_quantity": "1",
      "tax_totals": [
        {
          "tax_id": 1,
          "tax_amount": "190.00",
          "taxable_amount": "1000.00",
          "percent": "19.00"
        }
      ]
    },
    {
      "unit_measure_id": 70,
      "invoiced_quantity": "1",
      "line_extension_amount": "1000.00",
      "free_of_charge_indicator": false,
      "description": "Producto de prueba 2",
      "code": "PRUEBA2",
      "type_item_identification_id": 4,
      "price_amount": "1000.00",
      "base_quantity": "1",
      "tax_totals": [
        {
          "tax_id": 1,
          "tax_amount": "190.00",
          "taxable_amount": "1000.00",
          "percent": "19.00"
        }
      ]
    },
    {
      "unit_measure_id": 70,
      "invoiced_quantity": "1",
      "line_extension_amount": "1000.00",
      "free_of_charge_indicator": false,
      "description": "Producto de prueba 3",
      "code": "PRUEBA3",
      "type_item_identification_id": 4,
      "price_amount": "1000.00",
      "base_quantity": "1",
      "tax_totals": [
        {
          "tax_id": 1,
          "tax_amount": "190.00",
          "taxable_amount": "1000.00",
          "percent": "19.00"
        }
      ]
    }
  ]
}`
}

const INVOICE_LINES: readonly AnnotatedLine[] = [
  ['{'],
  [
    '  "number": 994899975,                          ',
    'Consecutivo (dentro del rango de la resolución)',
  ],
  ['  "type_document_id": 1,                        ', '1 = Factura electrónica de Venta'],
  ['  "date": "2026-05-08",                         ', 'Fecha de emisión (AAAA-MM-DD)'],
  ['  "time": "08:40:00",                           ', 'Hora de emisión (HH:MM:SS)'],
  ['  "resolution_number": "18760000001",           ', 'Número de la resolución DIAN'],
  ['  "prefix": "SETP",                             ', 'Prefijo de la resolución'],
  [
    '  "sendmail": false,                            ',
    'true = envía la factura por correo al cliente',
  ],
  ['  "customer": {                                 ', 'Datos del adquiriente (cliente)'],
  ['    "identification_number": "900765432",       ', 'NIT o cédula, sin dígito de verificación'],
  ['    "name": "CLIENTE DEMO S.A.S.",              ', 'Razón social o nombre completo'],
  ['    "email": "ejemplo@example.com"              ', 'Correo donde el cliente recibe la factura'],
  ['  },'],
  ['  "payment_form": {                             ', 'Forma de pago'],
  ['    "payment_form_id": 2,                       ', '1 = Contado, 2 = Crédito'],
  [
    '    "payment_method_id": 75,                    ',
    'Medio de pago (10 = Efectivo, 75 = Consignación, ...)',
  ],
  ['    "payment_due_date": "2026-11-30",           ', 'Fecha de vencimiento (solo crédito)'],
  ['    "duration_measure": "4"                     ', 'Plazo en días (solo crédito)'],
  ['  },'],
  ['  "legal_monetary_totals": {                    ', 'Totales del documento'],
  ['    "line_extension_amount": "1000.00",         ', 'Subtotal antes de impuestos'],
  ['    "tax_exclusive_amount": "1000.00",          ', 'Base gravable'],
  ['    "tax_inclusive_amount": "1190.00",          ', 'Subtotal + impuestos'],
  ['    "payable_amount": "1190.00"                 ', 'Total a pagar'],
  ['  },'],
  ['  "tax_totals": [                               ', 'Impuestos globales del documento'],
  ['    {'],
  ['      "tax_id": 1,                              ', '1 = IVA'],
  ['      "tax_amount": "190.00",                   ', 'Valor del impuesto'],
  ['      "percent": "19",                          ', 'Tarifa aplicada (%)'],
  ['      "taxable_amount": "1000.00"               ', 'Base sobre la que se calcula'],
  ['    }'],
  ['  ],'],
  ['  "invoice_lines": [                            ', 'Detalle de productos / servicios'],
  ['    {'],
  ['      "unit_measure_id": 70,                    ', '70 = Unidad'],
  ['      "invoiced_quantity": "1",                 ', 'Cantidad facturada'],
  ['      "line_extension_amount": "1000.00",       ', 'Total de la línea antes de impuestos'],
  [
    '      "free_of_charge_indicator": false,        ',
    'true si la línea es a título gratuito (muestra)',
  ],
  ['      "description": "Producto de prueba 1",    ', 'Descripción del producto o servicio'],
  ['      "code": "6455",                           ', 'Código interno del producto'],
  [
    '      "type_item_identification_id": 4,         ',
    '4 = Estándar de adopción del contribuyente',
  ],
  ['      "price_amount": "1000.00",                ', 'Precio unitario'],
  ['      "base_quantity": "1",                     ', 'Cantidad base del precio'],
  ['      "tax_totals": [                           ', 'Impuestos de la línea'],
  ['        {'],
  ['          "tax_id": 1,'],
  ['          "tax_amount": "190.00",'],
  ['          "taxable_amount": "1000.00",'],
  ['          "percent": "19.00"'],
  ['        }'],
  ['      ]'],
  ['    }'],
  ['  ]'],
  ['}'],
]

const CREDIT_NOTE_LINES: readonly AnnotatedLine[] = [
  ['{'],
  ['  "billing_reference": {                        ', 'Factura que se está afectando'],
  [
    '    "number": "SETP994899975",                  ',
    'Prefijo + consecutivo de la factura afectada',
  ],
  [
    '    "uuid": "941cf36af62dbbc06f105d2a80e9bfe683a90e84960eae4d351cc3afbe8f848c26c39bac4fbc80fa254824c6369ea694", ',
    'CUFE de la factura afectada (96 caracteres)',
  ],
  ['    "issue_date": "2026-05-08"                  ', 'Fecha de emisión de la factura afectada'],
  ['  },'],
  [
    '  "discrepancyresponsecode": 2,                 ',
    'Motivo: 1=Devolución parcial, 2=Anulación, 3=Rebaja o descuento, 4=Ajuste de precio, 5=Otros',
  ],
  [
    '  "number": 1,                                  ',
    'Consecutivo de la NC (dentro del rango de la resolución NC)',
  ],
  ['  "type_document_id": 4,                        ', '4 = Nota Crédito'],
  [
    '  "prefix": "NC",                               ',
    'Prefijo de la resolución de Nota Crédito (creada en el paso Resolución)',
  ],
  ['  "date": "2026-05-09",                         ', 'Fecha de emisión (AAAA-MM-DD)'],
  ['  "time": "10:30:00",                           ', 'Hora de emisión (HH:MM:SS)'],
  [
    '  "sendmail": false,                            ',
    'true = envía la nota por correo al cliente',
  ],
  ['  "customer": {                                 ', 'Mismo adquiriente de la factura afectada'],
  ['    "identification_number": "900765432",'],
  ['    "name": "CLIENTE DEMO S.A.S.",'],
  ['    "email": "ejemplo@example.com"'],
  ['  },'],
  ['  "legal_monetary_totals": {                    ', 'Totales de la nota crédito'],
  ['    "line_extension_amount": "1000.00",'],
  ['    "tax_exclusive_amount": "1000.00",'],
  ['    "tax_inclusive_amount": "1190.00",'],
  ['    "payable_amount": "1190.00"'],
  ['  },'],
  ['  "tax_totals": ['],
  ['    {'],
  ['      "tax_id": 1,                              ', '1 = IVA'],
  ['      "tax_amount": "190.00",'],
  ['      "percent": "19",'],
  ['      "taxable_amount": "1000.00"'],
  ['    }'],
  ['  ],'],
  ['  "credit_note_lines": [                        ', 'Detalle de las líneas que se acreditan'],
  ['    {'],
  ['      "unit_measure_id": 70,                    ', '70 = Unidad'],
  ['      "invoiced_quantity": "1",                 ', 'Cantidad a acreditar'],
  ['      "line_extension_amount": "1000.00",'],
  ['      "free_of_charge_indicator": false,'],
  ['      "description": "Producto de prueba 1",'],
  ['      "code": "6455",'],
  ['      "type_item_identification_id": 4,'],
  ['      "price_amount": "1000.00",'],
  ['      "base_quantity": "1",'],
  ['      "tax_totals": ['],
  ['        {'],
  ['          "tax_id": 1,'],
  ['          "tax_amount": "190.00",'],
  ['          "taxable_amount": "1000.00",'],
  ['          "percent": "19.00"'],
  ['        }'],
  ['      ]'],
  ['    }'],
  ['  ]'],
  ['}'],
]

export const DOCUMENTED_INVOICE_EXAMPLE = annotate(INVOICE_LINES)

export const DOCUMENTED_CREDIT_NOTE_EXAMPLE = annotate(CREDIT_NOTE_LINES)

export { COMMENT_MARKER }
