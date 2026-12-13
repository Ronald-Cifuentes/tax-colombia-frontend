import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Signal } from '@preact/signals-react'
import { notices } from '../../notifications'
import { TYPE_DOCUMENTS } from '../../testing/fixtures'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import type { ResolutionFormProps } from './types'
import { ResolutionForm } from './ResolutionForm'
import { toWire } from '../../api-client'
import { testSignal } from '../../testing/signals/test-signal'

const busy = testSignal(false)

const RESOLUTION = {
  id: 7,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  typeDocumentCode: '01',
  prefix: 'SETP',
  resolution: '187',
  resolutionDate: '2019-01-19',
  technicalKey: 'k',
  from: 1,
  to: 9,
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
  environmentId: 2,
}

function renderForm(
  reply: FakeReply,
  props: Partial<ResolutionFormProps> = {}
): { onSaved: jest.Mock; busy: Signal<boolean>; server: FakeServer } {
  const onSaved = jest.fn()
  const server = installFakeServer({
    'POST /admin-api/companies/900/resolutions': reply,
    'PUT /admin-api/companies/900/resolutions/7': reply,
  })
  render(
    <ResolutionForm
      formId='f'
      nit='900'
      mode='create'
      typeDocuments={TYPE_DOCUMENTS}
      busy={busy}
      onSaved={onSaved}
      {...props}
    >
      <button type='submit'>Guardar</button>
    </ResolutionForm>
  )
  return { onSaved, busy, server }
}

describe('ResolutionForm', () => {
  beforeEach(() => {
    busy.value = false
    notices.value = []
  })

  it('creates a resolution from the prefilled values', async () => {
    const { onSaved, server } = renderForm({ body: {} }, { prefill: { prefix: 'FE', from: '1' } })

    expect(screen.getByLabelText('Prefijo *')).toHaveValue('FE')
    await userEvent.selectOptions(screen.getByLabelText('Tipo de Documento *'), '1')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(lastRequestBody(server)).toMatchObject(
      toWire({ typeDocumentId: '1', prefix: 'FE', from: '1' })
    )
    expect(notices.value.map(notice => notice.text)).toEqual(['Resolución creada exitosamente.'])
  })

  it('edits keeping the prefix read-only', async () => {
    const { onSaved, server } = renderForm(
      { body: { message: 'Actualizada' } },
      { mode: 'edit', resolution: RESOLUTION }
    )

    expect(screen.getByDisplayValue('SETP')).toHaveAttribute('readonly')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(server.mock.calls[0][1]?.method).toBe('PUT')
    expect(notices.value.map(notice => notice.text)).toEqual(['Actualizada'])
  })

  it('explains simplified resolutions and support documents without technical key', async () => {
    renderForm(
      { body: {} },
      { defaultTypeDocumentId: 4, markRequired: false, technicalKeyApplies: false }
    )

    expect(screen.getByText('Tipo de resolución simplificada:')).toBeInTheDocument()
    expect(screen.getByLabelText('Clave Técnica')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Clave Técnica')).toHaveAttribute(
      'placeholder',
      'No aplica para Documento Soporte'
    )
  })

  it('shows field errors and server failures', async () => {
    const { onSaved, busy } = renderForm({
      status: 422,
      body: { errors: { prefix: ['Prefijo duplicado'] } },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Prefijo duplicado')).toBeInTheDocument()
    expect(notices.value.map(notice => notice.text)).toEqual([
      'Por favor corrige los errores en el formulario',
    ])
    expect(busy.value).toBe(false)

    installFakeServer({
      'POST /admin-api/companies/900/resolutions': { status: 500, body: { message: 'Caído' } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(notices.value.map(notice => notice.text)).toContain('Caído'))
    expect(onSaved).not.toHaveBeenCalled()
  })
})
