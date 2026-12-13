interface MailSettings {
  host: string
  port: string
  username: string
  encryption: string
  fromAddress: string
  fromName: string
  hasCustomConfig: boolean
}

export interface MailSettingsPage {
  companyName: string
  companyEmail: string
  identificationNumber: string
  dv: string
  settings: MailSettings
}

export interface MailSettingsUpdate {
  mail_host: string
  mail_port: string
  mail_username: string
  mail_password: string
  mail_encryption: string
  mail_from_address: string
  mail_from_name: string
}
