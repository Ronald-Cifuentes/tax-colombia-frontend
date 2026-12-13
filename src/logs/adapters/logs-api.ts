import { request, requestFile, type DownloadedFile } from '../../api-client'
import type { LogBook } from '../types'

interface LogBookPayload {
  files: string[]
  current_file: string | null
  logs:
    | {
        context: string
        level: string
        level_class: string
        date: string
        text: string
        stack: string | null
      }[]
    | null
}

export async function fetchLogBook(file: string | null): Promise<LogBook> {
  const payload = await request<LogBookPayload>('/admin-api/logs', {
    query: { file: file ?? undefined },
  })
  return {
    files: payload.files,
    currentFile: payload.current_file,
    entries:
      payload.logs?.map(entry => ({
        context: entry.context,
        level: entry.level,
        levelClass: entry.level_class,
        date: entry.date,
        text: entry.text,
        stack: entry.stack ?? '',
      })) ?? null,
  }
}

export function downloadLog(file: string): Promise<DownloadedFile> {
  return requestFile(`/admin-api/logs/${encodeURIComponent(file)}/download`)
}

export function cleanLog(file: string): Promise<unknown> {
  return request(`/admin-api/logs/${encodeURIComponent(file)}/clean`, { method: 'POST' })
}

export function deleteLog(file: string): Promise<unknown> {
  return request(`/admin-api/logs/${encodeURIComponent(file)}`, { method: 'DELETE' })
}
