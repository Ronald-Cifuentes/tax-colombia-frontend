import { toWire } from '../../api-client'
import { initialType, resolutionDefaults } from './functions'

const RESOLUTION = {
  id: 1,
  typeDocumentId: 4,
  typeDocumentName: 'Nota Crédito',
  typeDocumentCode: '91',
  prefix: 'NC',
  resolution: null,
  resolutionDate: null,
  technicalKey: null,
  from: null,
  to: null,
  dateFrom: null,
  dateTo: null,
  environmentId: 2,
}

describe('resolution form defaults', () => {
  it('starts from the resolution type, the given default or nothing', () => {
    expect(initialType(RESOLUTION, 1)).toBe('4')
    expect(initialType(undefined, 11)).toBe('11')
    expect(initialType(undefined, undefined)).toBe('')
  })

  it('prefers the edited resolution over the prefill', () => {
    expect(resolutionDefaults(undefined, { prefix: 'FE' })).toEqual({ prefix: 'FE' })
    expect(resolutionDefaults(RESOLUTION, { prefix: 'FE' })).toEqual({
      prefix: 'NC',
      resolution: undefined,
      from: undefined,
      to: undefined,
      ...toWire({
        resolutionDate: undefined,
        technicalKey: undefined,
        dateFrom: undefined,
        dateTo: undefined,
      }),
    })
    expect(
      resolutionDefaults({ ...RESOLUTION, from: 1, to: 9, resolution: '7' }, {})
    ).toMatchObject({ from: '1', to: '9', resolution: '7' })
  })
})
