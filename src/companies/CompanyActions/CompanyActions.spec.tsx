import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import type { CompanySummary } from '../types'
import { CompanyActions } from './CompanyActions'

const COMPANY = {
  id: 3,
  identificationNumber: '900123456',
  userName: 'ORACLE TEST SAS',
} as CompanySummary

function renderActions(onEdit = jest.fn()): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/home', record: true })
  render(
    <Router hook={location.hook}>
      <CompanyActions company={COMPANY} onEdit={onEdit} />
    </Router>
  )
  return location
}

async function choose(name: string): Promise<void> {
  await userEvent.click(screen.getByRole('button', { name: 'Acciones de ORACLE TEST SAS' }))
  await userEvent.click(screen.getByRole('menuitem', { name }))
}

describe('CompanyActions', () => {
  it('edits the company', async () => {
    const onEdit = jest.fn()
    renderActions(onEdit)

    await choose('Editar Empresa')

    expect(onEdit).toHaveBeenCalledTimes(1)
  })

  it('opens the electronic documents of the company by NIT', async () => {
    const location = renderActions()

    await choose('Documentos Electrónicos')

    expect(location.history[location.history.length - 1]).toBe('/companies/900123456/production')
  })

  it('opens the email configuration of the company by id', async () => {
    const location = renderActions()

    await choose('Configurar Correo')

    expect(location.history[location.history.length - 1]).toBe('/companies/3/configuration/email')
  })

  it('marks the Enterprise-only actions', async () => {
    const location = renderActions()

    await choose('Usuarios Enterprise')
    await choose('Acceso a la App Enterprise')
    await choose('Almacenamiento S3 Enterprise')

    expect(location.history).toEqual(['/home'])
  })
})
