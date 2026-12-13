import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import { InvoiceStep } from './InvoiceStep'

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderStep(
  reply: FakeReply = { body: { message: 'Factura enviada a la DIAN' } },
  json = '{"number": 1}',
  token = 'tok'
): { server: FakeServer; onJsonChange: jest.Mock; onClose: jest.Mock } {
  const handlers = { onJsonChange: jest.fn(), onClose: jest.fn() }
  const server = installFakeServer({ 'POST /api/ubl2.1/invoice': reply })
  render(<InvoiceStep token={token} json={json} {...handlers} />)
  return { ...handlers, server }
}

describe('InvoiceStep', () => {
  beforeEach(() => {
    notices.value = []
    Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue(undefined) } })
  })

  it('sends the invoice and shows the DIAN answer', async () => {
    const { server } = renderStep()

    await userEvent.click(screen.getByRole('button', { name: 'Enviar Factura' }))

    expect(await screen.findByLabelText('Respuesta DIAN')).toHaveValue(
      '{\n  "message": "Factura enviada a la DIAN"\n}'
    )
    expect(lastRequestBody(server)).toEqual({ number: 1 })
    expect(texts()).toEqual(['Factura enviada a la DIAN'])
  })

  it.each([
    [{ body: {} }, 'Factura enviada.'],
    [{ body: null }, 'Factura enviada.'],
    [{ status: 422, body: { errors: { number: ['Número usado'] } } }, 'Número usado'],
    [{ status: 500, body: { message: 'DIAN caída' } }, 'DIAN caída'],
    [{ status: 500, body: {} }, 'Error al enviar la factura.'],
  ])('reports the outcome %#', async (reply, message) => {
    renderStep(reply)

    await userEvent.click(screen.getByRole('button', { name: 'Enviar Factura' }))

    await waitFor(() => expect(texts()).toEqual([message]))
  })

  it('explains network failures', async () => {
    renderStep()
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('offline'))

    await userEvent.click(screen.getByRole('button', { name: 'Enviar Factura' }))

    await waitFor(() => expect(texts()).toEqual(['Error inesperado al enviar la factura.']))
  })

  it('rejects JSON that cannot be repaired', async () => {
    const { server } = renderStep(undefined, '{ roto')

    await userEvent.click(screen.getByRole('button', { name: 'Enviar Factura' }))

    expect(texts()[0]).toMatch(
      /^El JSON de la factura no es válido: .+\. Verifica que las claves tengan comillas dobles, sin comas finales\.$/
    )
    expect(server).not.toHaveBeenCalled()
  })

  it('edits the JSON keeping the highlight aligned', () => {
    const { onJsonChange } = renderStep()
    const editor = screen.getByLabelText('JSON de la Factura')
    const highlight = editor.previousElementSibling as HTMLPreElement

    fireEvent.change(editor, { target: { value: '{"number": 2}' } })
    editor.scrollTop = 40
    editor.scrollLeft = 7
    fireEvent.scroll(editor)

    expect(onJsonChange).toHaveBeenCalledWith('{"number": 2}')
    expect(highlight.scrollTop).toBe(40)
    expect(highlight.scrollLeft).toBe(7)
  })

  it('copies the endpoint, the bearer token and the clean examples', async () => {
    renderStep(undefined, '{}', '')

    expect(screen.getByText('Bearer {SU_TOKEN}')).toBeInTheDocument()
    const [urlButton, tokenButton] = screen.getAllByRole('button', { name: 'Copiar' })
    await userEvent.click(urlButton)
    await userEvent.click(tokenButton)
    await userEvent.click(screen.getByText('Ejemplo documentado: Factura Electrónica de Venta'))
    await userEvent.click(screen.getAllByRole('button', { name: 'Copiar JSON' })[0])

    const writeText = navigator.clipboard.writeText as jest.Mock
    expect(writeText).toHaveBeenNthCalledWith(1, 'http://localhost/api/ubl2.1/invoice')
    expect(writeText).toHaveBeenNthCalledWith(2, 'Bearer {SU_TOKEN}')
    expect(writeText.mock.calls[2][0]).not.toContain('//')
    expect(texts()).toEqual([
      'URL copiada',
      'Token copiado',
      'JSON copiado (sin comentarios, listo para enviar)',
    ])
  })

  it('reports when the browser refuses to copy', async () => {
    renderStep(undefined, '{}', '')
    Object.assign(navigator, {
      clipboard: { writeText: jest.fn().mockRejectedValue(new DOMException('Denied')) },
    })

    await userEvent.click(screen.getAllByRole('button', { name: 'Copiar' })[0])

    expect(texts()).toEqual(['No se pudo copiar al portapapeles'])
  })

  it('closes the wizard', async () => {
    const { onClose } = renderStep()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalled()
  })
})
