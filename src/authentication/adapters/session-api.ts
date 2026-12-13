import { ApiError, request } from '../../api-client'
import type { AdminUser, Credentials } from '../types'

interface UserPayload {
  user: {
    id: number
    name: string
    email: string
    api_token: string
    is_platform_admin: boolean
  }
}

const SESSION_PATH = '/admin-api/session'

function toAdminUser({ user }: UserPayload): AdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    apiToken: user.api_token,
    isPlatformAdmin: user.is_platform_admin,
  }
}

export async function fetchCurrentUser(): Promise<AdminUser | null> {
  try {
    return toAdminUser(await request<UserPayload>(SESSION_PATH))
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export async function openSession(credentials: Credentials): Promise<AdminUser> {
  return toAdminUser(
    await request<UserPayload>(SESSION_PATH, { method: 'POST', body: credentials })
  )
}

export async function closeSession(): Promise<void> {
  await request(SESSION_PATH, { method: 'DELETE' })
}
