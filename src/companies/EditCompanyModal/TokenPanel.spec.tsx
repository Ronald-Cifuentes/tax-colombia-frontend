import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { TokenPanel } from './TokenPanel'

const API_TOKEN = crypto.randomUUID()

describe('TokenPanel', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('shows the company token read-only and copies it', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    render(<TokenPanel apiToken={API_TOKEN} />)

    expect(screen.getByLabelText('Token de la Empresa')).toHaveAttribute('readonly')
    await userEvent.click(screen.getByRole('button', { name: 'Copiar token' }))

    expect(writeText).toHaveBeenCalledWith(API_TOKEN)
    expect(notices.value.map(notice => notice.text)).toEqual(['Token copiado al portapapeles'])
  })

  it('reports when the browser refuses to copy the token', async () => {
    const writeText = jest.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
    Object.assign(navigator, { clipboard: { writeText } })
    render(<TokenPanel apiToken={API_TOKEN} />)

    await userEvent.click(screen.getByRole('button', { name: 'Copiar token' }))

    expect(notices.value.map(notice => notice.text)).toEqual(['No se pudo copiar al portapapeles'])
  })

  it('reports that there is no token to copy', async () => {
    render(<TokenPanel apiToken='' />)

    expect(screen.getByLabelText('Token de la Empresa')).toHaveAttribute(
      'placeholder',
      'Sin token disponible'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Copiar token' }))

    expect(notices.value.map(notice => notice.text)).toEqual([
      'No hay token disponible para copiar',
    ])
  })
})
