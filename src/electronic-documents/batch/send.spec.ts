import { installFakeServer } from '../../testing/http'
import { sendBatchInvoice } from './send'
import { toWire } from '../../api-client'

const ACCEPTED = {
  Envelope: {
    Body: { SendBillSyncResponse: { SendBillSyncResult: { StatusCode: '00', IsValid: 'true' } } },
  },
}

const REJECTED = {
  Envelope: {
    Body: {
      SendBillSyncResponse: {
        SendBillSyncResult: {
          StatusCode: '99',
          IsValid: 'false',
          ErrorMessage: { string: 'Regla 90' },
        },
      },
    },
  },
}

describe('sendBatchInvoice', () => {
  it('reports accepted invoices', async () => {
    installFakeServer({
      'POST /api/ubl2.1/invoice': { body: { message: 'ok', ResponseDian: ACCEPTED } },
    })

    const outcome = await sendBatchInvoice('tok', toWire({ number: 5, invoiceLines: [] }))

    expect(outcome).toMatchObject({ number: '5', accepted: true, message: 'ok' })
    expect(outcome.details).toEqual([
      'line_extension_sum=0',
      'tax_exclusive=0',
      'tax_total=0',
      'payable=0',
      'ok',
    ])
    expect(JSON.parse(outcome.payload).number).toBe(5)
  })

  it.each([
    [{ errors: { number: ['Repetido'] }, error: 'Fallo' }, ['Fallo', 'Repetido']],
    [{ errors: ['A', 'B'] }, ['A', 'B']],
    [{ errors: 'Texto' }, ['Texto']],
    [{}, []],
  ])('collects every error shape %#', async (payload, expected) => {
    installFakeServer({ 'POST /api/ubl2.1/invoice': { status: 422, body: payload } })

    const outcome = await sendBatchInvoice('tok', { number: 1 })

    expect(outcome.accepted).toBe(false)
    expect(outcome.message).toBe('')
    expect(outcome.details.slice(4)).toEqual(expected)
  })

  it('adds the DIAN rule violations', async () => {
    installFakeServer({ 'POST /api/ubl2.1/invoice': { body: { ResponseDian: REJECTED } } })

    expect((await sendBatchInvoice('tok', { number: 1 })).details.slice(4)).toEqual(['Regla 90'])
  })

  it('propagates network failures', async () => {
    installFakeServer({})
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('offline'))

    await expect(sendBatchInvoice('tok', { number: 1 })).rejects.toThrow('offline')
  })
})
