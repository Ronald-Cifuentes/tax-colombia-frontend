import { translate as t } from '../texts'
import type { IssuedDocument } from '../types'

type Client = IssuedDocument['client']

export function clientName(client: Client): string {
  return client?.name ?? t('documents.noName')
}

export function clientIdentity(client: Client): string {
  const type = client?.documentTypeName ?? ''
  const number = client?.identificationNumber ?? t('documents.noIdentification')
  return `${type} ${number}-${client?.dv ?? ''}`
}
