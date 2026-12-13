import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import { installFakeServer } from '../../testing/http'
import { EventEnablement } from './EventEnablement'

describe('EventEnablement', () => {
  it('switches the RADIAN environment and confirms it', async () => {
    installFakeServer({
      'PUT /admin-api/companies/900123456/environments/event': { body: { message: 'Listo' } },
    })
    const onCompanyChanged = jest.fn()
    render(<EventEnablement company={COMPANY_PROFILE} onCompanyChanged={onCompanyChanged} />)

    expect(
      screen.getByText(/Los eventos RADIAN no requieren software específico/)
    ).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '2')

    expect(await screen.findByText('Listo')).toBeInTheDocument()
    expect(onCompanyChanged).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByText('Listo')).not.toBeInTheDocument()
  })

  it('shows failures', async () => {
    installFakeServer({
      'PUT /admin-api/companies/900123456/environments/event': {
        status: 500,
        body: { message: 'Error DIAN' },
      },
    })
    render(<EventEnablement company={COMPANY_PROFILE} onCompanyChanged={jest.fn()} />)

    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '2')

    expect(await screen.findByText('Error DIAN')).toBeInTheDocument()
  })
})
