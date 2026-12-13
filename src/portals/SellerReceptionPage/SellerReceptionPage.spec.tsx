import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, type FakeReply } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { SellerReceptionPage } from './SellerReceptionPage'

async function receive(
  reply: FakeReply,
  path = '/oksellersdocumentsreception/900',
  pattern = '/oksellersdocumentsreception/:nit'
): Promise<void> {
  installFakeServer({
    'POST /admin-api/portals/sellers/900/received-documents': reply,
    'POST /admin-api/portals/sellers//received-documents': reply,
  })
  renderRoute(<SellerReceptionPage />, path, pattern)
  await userEvent.upload(
    screen.getByLabelText('Archivo Attached Document XML'),
    new File(['<xml/>'], 'att.xml')
  )
  await userEvent.click(screen.getByRole('button', { name: 'Recibir documento' }))
}

describe('SellerReceptionPage', () => {
  it('uploads an attached document and shows the result', async () => {
    await receive({
      body: {
        title: 'Recepcion de documentos...',
        message: 'El archivo att.xml fue cargado satisfactoriamente',
      },
    })

    expect(await screen.findByRole('status')).toHaveTextContent(
      'El archivo att.xml fue cargado satisfactoriamente'
    )
  })

  it('shows the server explanation when the upload is refused', async () => {
    await receive(
      { status: 422, body: { message: 'El archivo att.xml no es un AttachedDocument' } },
      '/x',
      '/x'
    )

    expect(
      await screen.findByRole('heading', { name: 'Recepcion de documentos...' })
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'El archivo att.xml no es un AttachedDocument'
    )
  })
})
