export interface AdminUser {
  id: number
  name: string
  email: string
  apiToken: string
  isPlatformAdmin: boolean
}

export type SessionState =
  { status: 'unknown' } | { status: 'anonymous' } | { status: 'authenticated'; user: AdminUser }

export interface Credentials {
  email: string
  password: string
  remember: boolean
}
