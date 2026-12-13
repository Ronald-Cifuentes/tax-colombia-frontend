import { request, toWire } from '../../api-client'
import type { EnablementScope, ProcessAnswer, ProcessStep } from '../types'

function company(nit: string): string {
  return `/admin-api/companies/${nit}`
}

export function saveSoftware(
  nit: string,
  scope: 'invoice' | 'support',
  credentials: { id: string; pin: string }
): Promise<{ message?: string }> {
  return request(`${company(nit)}/software/${scope}`, { method: 'PUT', body: credentials })
}

export function changeEnvironment(
  nit: string,
  scope: EnablementScope,
  environmentId: string
): Promise<{ message?: string }> {
  return request(`${company(nit)}/environments/${scope}`, {
    method: 'PUT',
    body: toWire({ environmentId: Number(environmentId) }),
  })
}

export function runProcessStep(
  nit: string,
  { step, testSetId, zipkey }: { step: ProcessStep; testSetId: string; zipkey?: string }
): Promise<ProcessAnswer> {
  return request(`${company(nit)}/production/process`, {
    method: 'POST',
    body: toWire({ testSetId, step, type: 'invoice', zipkey }),
  })
}

export function consultNumberingRanges(
  nit: string,
  scope: 'invoice' | 'support'
): Promise<unknown> {
  return request(`${company(nit)}/production/numbering-ranges`, {
    method: 'POST',
    body: { type: scope },
  })
}
