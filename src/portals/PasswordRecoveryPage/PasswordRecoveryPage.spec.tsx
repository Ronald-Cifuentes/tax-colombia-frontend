import { screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { PasswordRecoveryPage } from './PasswordRecoveryPage'

describe('PasswordRecoveryPage', () => {
  it('requests a new company password', async () => {
    installFakeServer({
      'POST /admin-api/portals/sellers/900/password-recovery': {
        body: {
          title: 'Solicitud de nuevo password',
          message: 'Se ha enviado un mensaje de correo electronico',
        },
      },
    })

    renderRoute(
      <PasswordRecoveryPage party='seller' />,
      '/retrieve-password-seller/900',
      '/retrieve-password-seller/:owner'
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Se ha enviado un mensaje de correo electronico'
    )
  })

  it('confirms the new acquirer password', async () => {
    installFakeServer({
      'POST /admin-api/portals/customers/800/password-recovery/abc': {
        body: {
          title: 'Confirmacion de nuevo password',
          message: 'Se ha actualizado satisfactoriamente su password',
        },
      },
    })

    renderRoute(
      <PasswordRecoveryPage party='customer' />,
      '/accept-retrieve-password/800/abc',
      '/accept-retrieve-password/:owner/:hash'
    )

    expect(
      await screen.findByRole('heading', { name: 'Confirmacion de nuevo password' })
    ).toBeInTheDocument()
  })

  it('explains failures with the matching title', async () => {
    installFakeServer({
      'POST /admin-api/portals/customers//password-recovery/abc': { status: 500, body: {} },
    })

    renderRoute(<PasswordRecoveryPage party='customer' />, '/accept/abc', '/accept/:hash')

    expect(
      await screen.findByRole('heading', { name: 'Confirmacion de nuevo password' })
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No ha sido posible realizar la operacion')
  })

  it('titles failed requests as such', async () => {
    installFakeServer({
      'POST /admin-api/portals/sellers//password-recovery': { status: 500, body: {} },
    })

    renderRoute(<PasswordRecoveryPage party='seller' />, '/retrieve', '/retrieve')

    expect(
      await screen.findByRole('heading', { name: 'Solicitud de nuevo password' })
    ).toBeInTheDocument()
  })
})
