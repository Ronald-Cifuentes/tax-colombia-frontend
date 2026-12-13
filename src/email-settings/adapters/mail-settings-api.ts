import { request } from '../../api-client'
import type { MailSettingsPage, MailSettingsUpdate } from '../types'

interface MailSettingsPayload {
  company: { name: string; email: string; identification_number: string; dv: string }
  settings: {
    mail_host: string | null
    mail_port: number | string | null
    mail_username: string | null
    mail_encryption: string | null
    mail_from_address: string | null
    mail_from_name: string | null
    has_custom_config: boolean
  }
}

function path(companyId: string): string {
  return `/admin-api/companies/${companyId}/mail-settings`
}

export async function fetchMailSettings(companyId: string): Promise<MailSettingsPage> {
  const { company, settings } = await request<MailSettingsPayload>(path(companyId))
  return {
    companyName: company.name,
    companyEmail: company.email,
    identificationNumber: company.identification_number,
    dv: company.dv,
    settings: {
      host: settings.mail_host ?? '',
      port: String(settings.mail_port ?? ''),
      username: settings.mail_username ?? '',
      encryption: settings.mail_encryption ?? 'tls',
      fromAddress: settings.mail_from_address ?? '',
      fromName: settings.mail_from_name ?? '',
      hasCustomConfig: settings.has_custom_config,
    },
  }
}

export function saveMailSettings(
  companyId: string,
  values: MailSettingsUpdate
): Promise<{ message?: string }> {
  return request(path(companyId), { method: 'PUT', body: values })
}
