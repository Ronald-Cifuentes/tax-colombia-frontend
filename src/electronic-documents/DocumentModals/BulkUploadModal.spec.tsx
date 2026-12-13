import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { utils, write } from 'xlsx'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { BulkUploadModal } from './BulkUploadModal'

const ACCEPTED = {
  Envelope: {
    Body: { SendBillSyncResponse: { SendBillSyncResult: { StatusCode: '00', IsValid: 'true' } } },
  },
}

function excel(rows: unknown[][]): File {
  const book = utils.book_new()
  utils.book_append_sheet(book, utils.aoa_to_sheet(rows), 'Hoja')
  const bytes = write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  const file = new File([bytes], 'lote.xlsx')
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes })
  return file
}

const SALES = excel([
  [
    'number',
    'prefix',
    'line_extension_amount',
    'line_tax_tax_amount',
    'line_invoiced_quantity',
    'line_base_quantity',
    'line_tax_percent',
  ],
  [1, 'SETP', 100, 19, 1, 1, 19],
  [2, 'SETP', 50, 9.5, 1, 1, 19],
  [3, 'SETP', 10, 0, 1, 1, 0],
])

function renderModal(routes: Record<string, FakeRoute> = {}): {
  onClose: jest.Mock
  onChanged: jest.Mock
} {
  const handlers = { onClose: jest.fn(), onChanged: jest.fn() }
  installFakeServer(routes)
  render(<BulkUploadModal company={COMPANY_PROFILE} {...handlers} />)
  return handlers
}

describe('BulkUploadModal', () => {
  let alert: jest.SpyInstance

  beforeEach(() => {
    alert = jest.spyOn(window, 'alert').mockImplementation(() => undefined)
  })

  afterEach(() => alert.mockRestore())

  it('asks for a file before processing', async () => {
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: /Procesar Facturas/ }))
    expect(alert).toHaveBeenCalledWith('No hay facturas para procesar')
    await userEvent.click(screen.getByRole('tab', { name: 'Facturas de Salud' }))
    expect(screen.getByRole('link', { name: /Descargar Plantilla Salud/ })).toHaveAttribute(
      'href',
      '/xlsx/co-documents-batch-health.xlsx'
    )
    await userEvent.click(screen.getByRole('button', { name: /Procesar Facturas/ }))
    expect(alert).toHaveBeenLastCalledWith('No hay facturas de salud para procesar')
  })

  it('processes the sales batch and reports each invoice', async () => {
    let call = 0
    const { onClose, onChanged } = renderModal({
      'POST /api/ubl2.1/invoice': () => {
        call += 1
        if (call === 1) return { body: { message: 'Aceptada', ResponseDian: ACCEPTED } }
        if (call === 2) return { status: 422, body: { errors: { number: ['Repetido'] } } }
        return new Promise((_, reject) => reject(new TypeError('offline')))
      },
    })

    fireEvent.change(screen.getByLabelText('Archivo Excel'), { target: { files: [SALES] } })
    expect(
      await screen.findByText('Datos preparados. 3 facturas listas para procesar.')
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Procesar Facturas/ }))

    expect(await screen.findByText(/Se procesaron 3 facturas\./)).toBeInTheDocument()
    expect(screen.getByText('¡Enviado correctamente! (ACEPTADO)')).toBeInTheDocument()
    expect(screen.getByText('Repetido')).toBeInTheDocument()
    expect(screen.getByText(/Error en Factura 3: offline/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Finalizar/ }))
    expect(onClose).toHaveBeenCalled()
    expect(onChanged).toHaveBeenCalled()
  })

  it('prepares health invoices and reports unreadable or empty files', async () => {
    renderModal()
    await userEvent.click(screen.getByRole('tab', { name: 'Facturas de Salud' }))

    fireEvent.change(screen.getByLabelText('Archivo Excel'), {
      target: { files: [excel([['number'], [7], [7]])] },
    })
    expect(
      await screen.findByText(
        '1 facturas de salud preparadas para procesar (agrupadas por número).'
      )
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Archivo Excel'), {
      target: { files: [excel([['number']])] },
    })
    await waitFor(() => expect(alert).toHaveBeenCalledWith('El archivo Excel está vacío'))

    const broken = new File(['x'], 'roto.xlsx')
    Object.defineProperty(broken, 'arrayBuffer', {
      value: async () => Promise.reject(new Error('ilegible')),
    })
    fireEvent.change(screen.getByLabelText('Archivo Excel'), { target: { files: [broken] } })
    expect(await screen.findByText('Error: ilegible')).toBeInTheDocument()
    expect(alert).toHaveBeenLastCalledWith('Error procesando el archivo Excel: ilegible')

    const odd = new File(['x'], 'raro.xlsx')
    Object.defineProperty(odd, 'arrayBuffer', { value: async () => Promise.reject('raro') })
    fireEvent.change(screen.getByLabelText('Archivo Excel'), { target: { files: [odd] } })
    expect(await screen.findByText('Error: raro')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Archivo Excel'), { target: { files: [] } })
  })

  it('closes without refreshing when nothing was processed', async () => {
    const { onClose, onChanged } = renderModal()

    await userEvent.click(screen.getAllByRole('button', { name: /Cerrar/ })[1])

    expect(onClose).toHaveBeenCalled()
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('labels health results', async () => {
    renderModal({ 'POST /api/ubl2.1/invoice': { body: { message: 'ok', ResponseDian: ACCEPTED } } })
    await userEvent.click(screen.getByRole('tab', { name: 'Facturas de Salud' }))

    fireEvent.change(screen.getByLabelText('Archivo Excel'), {
      target: { files: [excel([['number'], [8]])] },
    })
    await screen.findByText('1 facturas de salud preparadas para procesar (agrupadas por número).')
    await userEvent.click(screen.getByRole('button', { name: /Procesar Facturas/ }))

    expect(await screen.findByText('Factura Salud 8')).toBeInTheDocument()
    expect(screen.getByText(/Se procesaron 1 facturas de salud\./)).toBeInTheDocument()
  })
})
