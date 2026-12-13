import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tabs } from './Tabs'
import { TabPanel } from './TabPanel'

const ITEMS = [
  { id: 'invoice', label: 'Factura electrónica' },
  { id: 'payroll', label: 'Nómina electrónica', disabled: true },
  { id: 'support', label: 'Documento soporte' },
  { id: 'event', label: 'Eventos RADIAN' },
]

function renderTabs(activeId = 'invoice', onSelect = jest.fn()): jest.Mock {
  render(
    <>
      <Tabs
        items={ITEMS}
        activeId={activeId}
        onSelect={onSelect}
        label='Tipo de documento'
        idPrefix='documents'
        variant='document'
        className='main'
      />
      <TabPanel idPrefix='documents' tabId={activeId} className='pane'>
        panel {activeId}
      </TabPanel>
    </>
  )
  return onSelect
}

describe('Tabs', () => {
  it('marks the active tab and links it to its panel', () => {
    renderTabs()

    const active = screen.getByRole('tab', { name: 'Factura electrónica' })
    expect(active).toHaveAttribute('aria-selected', 'true')
    expect(active).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tabpanel', { name: 'Factura electrónica' })).toHaveTextContent(
      'panel invoice'
    )
    expect(screen.getByRole('tablist', { name: 'Tipo de documento' })).toHaveClass(
      'tablist',
      'document',
      'main'
    )
  })

  it('keeps unavailable tabs disabled', () => {
    renderTabs()

    expect(screen.getByRole('tab', { name: 'Nómina electrónica' })).toBeDisabled()
  })

  it('selects a tab on click', async () => {
    const onSelect = renderTabs()

    await userEvent.click(screen.getByRole('tab', { name: 'Eventos RADIAN' }))

    expect(onSelect).toHaveBeenCalledWith('event')
  })

  it('moves to the next enabled tab with the right arrow, skipping disabled ones', async () => {
    const onSelect = renderTabs()
    screen.getByRole('tab', { name: 'Factura electrónica' }).focus()

    await userEvent.keyboard('{ArrowRight}')

    expect(onSelect).toHaveBeenCalledWith('support')
  })

  it('wraps to the last tab with the left arrow', async () => {
    const onSelect = renderTabs()
    screen.getByRole('tab', { name: 'Factura electrónica' }).focus()

    await userEvent.keyboard('{ArrowLeft}')

    expect(onSelect).toHaveBeenCalledWith('event')
  })

  it('jumps to the first and last tabs with home and end', async () => {
    const onSelect = renderTabs('support')
    screen.getByRole('tab', { name: 'Documento soporte' }).focus()

    await userEvent.keyboard('{End}')
    await userEvent.keyboard('{Home}')

    expect(onSelect).toHaveBeenNthCalledWith(1, 'event')
    expect(onSelect).toHaveBeenNthCalledWith(2, 'invoice')
  })

  it('ignores other keys', async () => {
    const onSelect = renderTabs()
    screen.getByRole('tab', { name: 'Factura electrónica' }).focus()

    await userEvent.keyboard('a')

    expect(onSelect).not.toHaveBeenCalled()
  })

  it('starts from the first enabled tab when the active one is unknown', async () => {
    const onSelect = renderTabs('missing')
    screen.getByRole('tab', { name: 'Factura electrónica' }).focus()

    await userEvent.keyboard('{ArrowRight}')

    expect(onSelect).toHaveBeenCalledWith('support')
  })
})
