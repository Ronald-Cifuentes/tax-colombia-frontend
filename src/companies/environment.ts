import type { EnvironmentStatus } from './types'

const PRODUCTION_ENVIRONMENT = 1

const HABILITATION_HOST_MARK = '-hab.dian.gov.co'

export function isProduction(status: EnvironmentStatus): boolean {
  return status.environmentId === PRODUCTION_ENVIRONMENT
}

export function softwareTargetsProduction(status: EnvironmentStatus): boolean | null {
  return status.softwareUrl ? !status.softwareUrl.includes(HABILITATION_HOST_MARK) : null
}

export function hasEnvironmentMismatch(status: EnvironmentStatus): boolean {
  const target = softwareTargetsProduction(status)
  return target !== null && target !== isProduction(status)
}
