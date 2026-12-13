import { act } from 'react'
import { screen } from '@testing-library/react'
import { installFakeServer } from './testing/http'

describe('main entry', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('mounts the administration into the root element', async () => {
    document.body.innerHTML = "<div id='root'></div>"
    installFakeServer({
      'GET /admin-api/session': { status: 401, body: { message: 'Unauthenticated.' } },
    })

    await act(async () => {
      await import('./main')
    })

    expect(await screen.findByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
  })

  it('fails fast when the page has no root element', async () => {
    jest.resetModules()

    await expect(import('./main')).rejects.toThrow('Missing #root element')
  })
})
