import { hasEnvironmentMismatch, isProduction, softwareTargetsProduction } from './environment'

const HAB = 'https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc'
const PROD = 'https://vpfe.dian.gov.co/WcfDianCustomerServices.svc'

describe('environment policy', () => {
  it('recognises the production environment', () => {
    expect(isProduction({ environmentId: 1, softwareUrl: null, software: null })).toBe(true)
    expect(isProduction({ environmentId: 2, softwareUrl: null, software: null })).toBe(false)
  })

  it('reads where the software sends documents', () => {
    expect(softwareTargetsProduction({ environmentId: 2, softwareUrl: PROD, software: null })).toBe(
      true
    )
    expect(softwareTargetsProduction({ environmentId: 2, softwareUrl: HAB, software: null })).toBe(
      false
    )
    expect(
      softwareTargetsProduction({ environmentId: 2, softwareUrl: null, software: null })
    ).toBeNull()
  })

  it('flags a company whose software points elsewhere', () => {
    expect(hasEnvironmentMismatch({ environmentId: 2, softwareUrl: PROD, software: null })).toBe(
      true
    )
    expect(hasEnvironmentMismatch({ environmentId: 1, softwareUrl: PROD, software: null })).toBe(
      false
    )
    expect(hasEnvironmentMismatch({ environmentId: 2, softwareUrl: null, software: null })).toBe(
      false
    )
  })
})
