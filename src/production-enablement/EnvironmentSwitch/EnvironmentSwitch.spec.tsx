import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import { EnvironmentSwitch } from './EnvironmentSwitch'
import { toWire } from '../../api-client'

function renderSwitch(
  reply: FakeReply,
  scope: 'support' | 'event' = 'support'
): { server: FakeServer; onChanged: jest.Mock; onFailed: jest.Mock } {
  const handlers = { onChanged: jest.fn(), onFailed: jest.fn() }
  const server = installFakeServer({
    [`PUT /admin-api/companies/900/environments/${scope}`]: reply,
  })
  render(
    <EnvironmentSwitch
      nit='900'
      scope={scope}
      status={COMPANY_PROFILE.environments[scope]}
      {...handlers}
    />
  )
  return { ...handlers, server }
}

describe('EnvironmentSwitch', () => {
  it('moves the family to production', async () => {
    const { onChanged, server } = renderSwitch({ body: { message: 'Ambiente actualizado' } })

    expect(screen.getByText('Habilitación', { selector: 'span' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '1')

    await waitFor(() => expect(onChanged).toHaveBeenCalledWith('Ambiente actualizado'))
    expect(lastRequestBody(server)).toEqual(toWire({ environmentId: 1 }))
  })

  it('reports the default confirmation and failures', async () => {
    const { onChanged, onFailed } = renderSwitch({ body: {} }, 'event')

    expect(screen.getByText('Producción', { selector: 'span' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '2')
    await waitFor(() =>
      expect(onChanged).toHaveBeenCalledWith('Ambiente actualizado correctamente')
    )

    installFakeServer({
      'PUT /admin-api/companies/900/environments/event': {
        status: 500,
        body: { message: 'Sin permiso' },
      },
    })
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '2')
    await waitFor(() => expect(onFailed).toHaveBeenCalledWith('Sin permiso'))
  })
})
