import { installFakeServer } from '../../testing/http'
import { cleanLog, deleteLog, downloadLog, fetchLogBook } from './logs-api'
import { toWire } from '../../api-client'

describe('logs api', () => {
  it('reads the log book of the requested file', async () => {
    const server = installFakeServer({
      'GET /admin-api/logs': {
        body: toWire({
          files: ['laravel.log'],
          currentFile: 'laravel.log',
          logs: [
            toWire({
              context: 'local',
              level: 'error',
              levelClass: 'danger',
              date: 'd',
              text: 't',
              stack: null,
            }),
          ],
        }),
      },
    })

    await expect(fetchLogBook('laravel.log')).resolves.toEqual({
      files: ['laravel.log'],
      currentFile: 'laravel.log',
      entries: [
        { context: 'local', level: 'error', levelClass: 'danger', date: 'd', text: 't', stack: '' },
      ],
    })
    expect(server.mock.calls[0][0]).toContain('file=laravel.log')
    await fetchLogBook(null)
    expect(server.mock.calls[1][0]).not.toContain('file=')
  })

  it('reports oversized files without entries', async () => {
    installFakeServer({
      'GET /admin-api/logs': { body: toWire({ files: [], currentFile: null, logs: null }) },
    })

    await expect(fetchLogBook(null)).resolves.toEqual({
      files: [],
      currentFile: null,
      entries: null,
    })
  })

  it('downloads, cleans and deletes a file', async () => {
    const blob = new Blob(['log'], { type: 'text/plain' })
    const server = installFakeServer({
      'GET /admin-api/logs/a%20b.log/download': {
        body: blob,
        headers: { 'content-disposition': 'attachment; filename="a b.log"' },
      },
      'POST /admin-api/logs/a%20b.log/clean': { status: 204 },
      'DELETE /admin-api/logs/a%20b.log': { status: 204 },
    })

    await expect(downloadLog('a b.log')).resolves.toMatchObject({ filename: 'a b.log' })
    await cleanLog('a b.log')
    await deleteLog('a b.log')
    expect(server).toHaveBeenCalledTimes(3)
  })
})
