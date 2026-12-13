import { creationLink, readNumberingRanges } from './numbering'

const envelope = (result: unknown): unknown => ({
  ResponseDian: {
    Envelope: { Body: { GetNumberingRangeResponse: { GetNumberingRangeResult: result } } },
  },
})

const RANGE = {
  Prefix: 'FE',
  ResolutionNumber: '18764000001',
  ResolutionDate: '2024-01-01',
  FromNumber: '1',
  ToNumber: '1000',
  ValidDateFrom: '2024-01-01',
  ValidDateTo: '2026-01-01',
  TechnicalKey: 'abc',
}

describe('readNumberingRanges', () => {
  it('reads one or many ranges', () => {
    expect(
      readNumberingRanges(
        envelope({ OperationDescription: 'ok', ResponseList: { NumberRangeResponse: RANGE } })
      )
    ).toEqual({
      description: 'ok',
      ranges: [
        {
          prefix: 'FE',
          resolutionNumber: '18764000001',
          resolutionDate: '2024-01-01',
          fromNumber: '1',
          toNumber: '1000',
          validDateFrom: '2024-01-01',
          validDateTo: '2026-01-01',
          technicalKey: 'abc',
        },
      ],
    })
    expect(
      readNumberingRanges(envelope({ ResponseList: { NumberRangeResponse: [RANGE, {}] } }))?.ranges
    ).toHaveLength(2)
  })

  it('blanks nil technical keys and missing values', () => {
    const result = readNumberingRanges(
      envelope({
        ResponseList: {
          NumberRangeResponse: [{ TechnicalKey: { _attributes: { nil: 'true' } } }, {}],
        },
      })
    )

    expect(result?.ranges.map(range => range.technicalKey)).toEqual(['', ''])
    expect(result?.ranges[1].prefix).toBe('')
    expect(result?.description).toBe('')
  })

  it('returns no ranges when the list is absent and null for foreign answers', () => {
    expect(readNumberingRanges(envelope({ OperationDescription: 'Sin rangos' }))).toEqual({
      ranges: [],
      description: 'Sin rangos',
    })
    expect(readNumberingRanges({ error: 'x' })).toBeNull()
  })
})

describe('creationLink', () => {
  it('prefills the resolution creation form', () => {
    const [range] =
      readNumberingRanges(envelope({ ResponseList: { NumberRangeResponse: RANGE } }))?.ranges ?? []

    expect(creationLink('900', range)).toBe(
      '/companies/900/configuration/resolutions/create?prefix=FE&resolution=18764000001&resolution_date=2024-01-01&from=1&to=1000&date_from=2024-01-01&date_to=2026-01-01&technical_key=abc'
    )
  })
})
