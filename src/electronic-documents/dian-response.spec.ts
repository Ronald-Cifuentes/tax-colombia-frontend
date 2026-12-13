import { dianErrors, isAcceptedByDian, sendBillResult } from './dian-response'

const accepted = {
  Envelope: {
    Body: { SendBillSyncResponse: { SendBillSyncResult: { IsValid: 'true', StatusCode: '00' } } },
  },
}

describe('DIAN response reading', () => {
  it('detects an accepted document', () => {
    expect(isAcceptedByDian(accepted)).toBe(true)
    expect(sendBillResult(accepted)?.StatusCode).toBe('00')
  })

  it('rejects missing or invalid answers', () => {
    expect(isAcceptedByDian(null)).toBe(false)
    expect(isAcceptedByDian({ Envelope: {} })).toBe(false)
  })

  it('collects the DIAN error messages', () => {
    const wrap = (value: unknown): unknown => ({
      Envelope: {
        Body: { SendBillSyncResponse: { SendBillSyncResult: { ErrorMessage: { string: value } } } },
      },
    })

    expect(dianErrors(wrap('Regla: FAD06'))).toEqual(['Regla: FAD06'])
    expect(dianErrors(wrap(['a', 'b']))).toEqual(['a', 'b'])
    expect(dianErrors(accepted)).toEqual([])
  })
})
