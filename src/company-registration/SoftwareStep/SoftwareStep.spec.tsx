import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, type FakeReply } from '../../testing/http'
import { SoftwareStep } from './SoftwareStep'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const SOFTWARE_PIN = shortSecret()

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderStep(
  reply: FakeReply = { body: { success: true, message: 'Software guardado' } }
): jest.Mock {
  const onSaved = jest.fn()
  installFakeServer({ 'PUT /api/ubl2.1/config/software': reply })
  render(<SoftwareStep token={API_TOKEN} onSaved={onSaved} />)
  return onSaved
}

async function fill(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Identificador del Software (ID)'), 'abc')
  await userEvent.type(screen.getByLabelText('PIN'), SOFTWARE_PIN)
  await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
}

describe('SoftwareStep', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('requires the identifier and the PIN', async () => {
    const onSaved = renderStep()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getAllByText('Debe configurar el software con su PIN.')).toHaveLength(2)
    expect(texts()).toEqual(['Debe configurar el software con su PIN.'])
    expect(onSaved).not.toHaveBeenCalled()
  })

  it('stores the software', async () => {
    const onSaved = renderStep()

    await fill()

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(texts()).toEqual(['Software guardado'])
  })

  it.each([
    [{ body: { success: false, message: 'PIN inválido' } }, 'PIN inválido'],
    [{ body: { success: false } }, 'Error al guardar el software.'],
    [{ body: { success: true } }, ''],
    [{ status: 422, body: { errors: { id: ['ID inválido'] } } }, 'ID inválido'],
    [{ status: 500, body: {} }, 'Error inesperado al guardar el software.'],
  ])('reports the outcome %#', async (reply, message) => {
    renderStep(reply)

    await fill()

    await waitFor(() => expect(texts()).toEqual([message]))
  })

  it('previews how to obtain the credentials from DIAN', async () => {
    renderStep()

    await userEvent.click(screen.getByRole('button', { name: 'Vista Previa' }))
    expect(
      screen.getByRole('dialog', {
        name: 'Cómo crear el software y obtener el ID y PIN (portal DIAN)',
      })
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
