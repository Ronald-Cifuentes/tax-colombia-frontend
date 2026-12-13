import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, type FakeRoute, type FakeServer } from '../../testing/http'
import { LogViewerPage } from './LogViewerPage'
import { toWire } from '../../api-client'

const BOOK = toWire({
  files: ['laravel-2026-12-11.log', 'laravel-2026-12-10.log'],
  currentFile: 'laravel-2026-12-11.log',
  logs: [
    toWire({
      context: 'local',
      level: 'error',
      levelClass: 'danger',
      date: '2026-12-11 12:00:00',
      text: 'Falla',
      stack: null,
    }),
  ],
})

function renderPage(routes: Record<string, FakeRoute> = {}): FakeServer {
  const server = installFakeServer({
    'GET /admin-api/logs': request => ({
      body:
        request.query.get('file') === 'laravel-2026-12-10.log'
          ? toWire({ ...BOOK, currentFile: 'laravel-2026-12-10.log', logs: null })
          : BOOK,
    }),
    ...routes,
  })
  render(<LogViewerPage />)
  return server
}

describe('LogViewerPage', () => {
  beforeEach(() => {
    localStorage.clear()
    notices.value = []
    window.URL.createObjectURL = jest.fn(() => 'blob:log')
    window.URL.revokeObjectURL = jest.fn()
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
  })

  afterEach(() => jest.restoreAllMocks())

  it('lists the log files and the entries of the current one', async () => {
    renderPage()

    expect(await screen.findByText('Falla')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Laravel Log Viewer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'laravel-2026-12-11.log' })).toHaveAttribute(
      'aria-current',
      'true'
    )
    await userEvent.click(screen.getByRole('button', { name: 'laravel-2026-12-10.log' }))
    expect(await screen.findByText('Log file >50M, please download it.')).toBeInTheDocument()
  })

  it('remembers the dark mode switch', async () => {
    const { container } = render(<></>)
    renderPage()
    await screen.findByText('Falla')

    await userEvent.click(screen.getByRole('switch', { name: 'Dark Mode' }))
    expect(localStorage.getItem('app-logdarkmode')).toBe('true')
    expect(document.querySelector('.dark')).not.toBeNull()
    await userEvent.click(screen.getByRole('switch', { name: 'Dark Mode' }))
    expect(localStorage.getItem('app-logdarkmode')).toBeNull()
    expect(container).toBeEmptyDOMElement()
  })

  it('downloads, cleans and deletes the current file after confirmation', async () => {
    const confirm = jest.spyOn(window, 'confirm')
    const server = renderPage({
      'GET /admin-api/logs/laravel-2026-12-11.log/download': {
        body: new Blob(['x'], { type: 'text/plain' }),
      },
      'POST /admin-api/logs/laravel-2026-12-11.log/clean': { status: 204 },
      'DELETE /admin-api/logs/laravel-2026-12-11.log': {
        status: 500,
        body: { message: 'Sin permiso' },
      },
    })
    await screen.findByText('Falla')

    await userEvent.click(screen.getByRole('button', { name: 'Download file' }))
    await waitFor(() => expect(window.URL.createObjectURL).toHaveBeenCalled())
    confirm.mockReturnValueOnce(false)
    await userEvent.click(screen.getByRole('button', { name: 'Clean file' }))
    expect(server.mock.calls.some(([url]) => String(url).endsWith('/clean'))).toBe(false)
    confirm.mockReturnValueOnce(true)
    await userEvent.click(screen.getByRole('button', { name: 'Clean file' }))
    await waitFor(() =>
      expect(server.mock.calls.some(([url]) => String(url).endsWith('/clean'))).toBe(true)
    )
    confirm.mockReturnValueOnce(true)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete file' }))
    await waitFor(() => expect(notices.value.map(notice => notice.text)).toEqual(['Sin permiso']))
    confirm.mockRestore()
  })

  it('reports download failures and unavailable logs', async () => {
    renderPage({
      'GET /admin-api/logs/laravel-2026-12-11.log/download': {
        status: 404,
        body: { message: 'No existe' },
      },
    })
    await screen.findByText('Falla')

    await userEvent.click(screen.getByRole('button', { name: 'Download file' }))
    await waitFor(() => expect(notices.value.map(notice => notice.text)).toEqual(['No existe']))

    installFakeServer({ 'GET /admin-api/logs': { status: 500, body: { message: 'Caído' } } })
    render(<LogViewerPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Caído')
  })
})
