import { render, screen } from '@testing-library/react'
import { EnvironmentBadge } from './EnvironmentBadge'

const HAB = 'https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc'
const PROD = 'https://vpfe.dian.gov.co/WcfDianCustomerServices.svc'

describe('EnvironmentBadge', () => {
  it('shows the habilitation environment by default', () => {
    render(<EnvironmentBadge status={{ environmentId: 2, softwareUrl: HAB, software: null }} />)

    expect(screen.getByText('Ambiente: Habilitación')).toHaveClass('habilitation')
    expect(screen.queryByText(/Envía a/)).not.toBeInTheDocument()
  })

  it('prefixes the document family and shows production', () => {
    render(
      <EnvironmentBadge
        status={{ environmentId: 1, softwareUrl: PROD, software: null }}
        label='Facturas'
      />
    )

    expect(screen.getByText('Facturas: Producción')).toHaveClass('production')
  })

  it('warns when the software sends somewhere else', () => {
    render(<EnvironmentBadge status={{ environmentId: 2, softwareUrl: PROD, software: null }} />)

    expect(screen.getByText(/Envía a Producción/)).toHaveAttribute(
      'title',
      `La empresa está marcada en Habilitación pero el software apunta a Producción (${PROD}). Los documentos se envían a donde apunta el software.`
    )
  })

  it('warns about a production company sending to habilitation', () => {
    render(<EnvironmentBadge status={{ environmentId: 1, softwareUrl: HAB, software: null }} />)

    expect(screen.getByText(/Envía a Habilitación/)).toBeInTheDocument()
  })
})
