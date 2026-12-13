import { HABILITATION_RESOLUTION, EMPTY_COMPANY } from './consts'
import { companyViolations, resolutionViolations, rutViolations, softwareViolations } from './rules'
import { toWire } from '../api-client'

const SOFTWARE_PIN = crypto.randomUUID()

const COMPLETE = toWire({
  nit: '900123456',
  dv: '8',
  businessName: 'ORACLE TEST SAS',
  merchantRegistration: '0000000-00',
  phone: '3001234567',
  email: 'oracle@example.com',
  address: 'CALLE 1',
  departmentId: '31',
  municipalityId: '820',
  typeDocumentIdentificationId: '6',
  typeLiabilityId: '14',
  typeOrganizationId: '1',
  typeRegimeId: '1',
})

describe('companyViolations', () => {
  it('requires every company field', () => {
    expect(Object.values(companyViolations(EMPTY_COMPANY))).toHaveLength(13)
    expect(companyViolations({ ...COMPLETE, phone: '' })).toEqual({ phone: 'required' })
    expect(companyViolations(COMPLETE)).toEqual({})
  })
})

describe('rutViolations', () => {
  it('separates critical RUT fields from undetected ones', () => {
    expect(rutViolations(toWire({ ...COMPLETE, typeRegimeId: '', email: '' }))).toEqual(
      toWire({
        typeRegimeId: 'required',
        email: 'notDetected',
      })
    )
  })
})

describe('resolutionViolations', () => {
  it('accepts the DIAN habilitation defaults', () => {
    expect(resolutionViolations(HABILITATION_RESOLUTION)).toEqual({})
  })

  it('checks type, prefix and range', () => {
    expect(
      resolutionViolations(
        toWire({
          ...HABILITATION_RESOLUTION,
          typeDocumentId: 0,
          prefix: 'ABCDE',
          from: 'x',
          to: '',
        })
      )
    ).toEqual(
      toWire({
        typeDocumentId: 'typeRequired',
        prefix: 'prefixTooLong',
        from: 'fromInvalid',
        to: 'toInvalid',
      })
    )
    expect(resolutionViolations({ ...HABILITATION_RESOLUTION, from: '10', to: '10' })).toEqual({
      to: 'toNotAfterFrom',
    })
  })

  it('demands the authorisation data of sales invoices', () => {
    expect(
      resolutionViolations(
        toWire({
          ...HABILITATION_RESOLUTION,
          resolution: '',
          resolutionDate: '2019',
          technicalKey: '',
          dateFrom: '',
          dateTo: '',
        })
      )
    ).toEqual(
      toWire({
        resolution: 'resolutionRequired',
        resolutionDate: 'resolutionDateRequired',
        technicalKey: 'technicalKeyRequired',
        dateFrom: 'dateFromRequired',
        dateTo: 'dateToRequired',
      })
    )
    expect(
      resolutionViolations(toWire({ ...HABILITATION_RESOLUTION, dateTo: '2019-01-19' }))
    ).toEqual(
      toWire({
        dateTo: 'dateToNotAfterFrom',
      })
    )
  })

  it('relaxes the authorisation data for other documents', () => {
    expect(
      resolutionViolations(
        toWire({ ...HABILITATION_RESOLUTION, typeDocumentId: 4, resolution: '', technicalKey: '' })
      )
    ).toEqual({})
  })
})

describe('softwareViolations', () => {
  it('requires both identifier and PIN', () => {
    expect(softwareViolations('id', SOFTWARE_PIN)).toEqual({})
    expect(softwareViolations(' ', SOFTWARE_PIN)).toEqual({
      id: 'softwareRequired',
      pin: 'softwareRequired',
    })
    expect(softwareViolations('id', '')).toEqual({
      id: 'softwareRequired',
      pin: 'softwareRequired',
    })
  })
})
