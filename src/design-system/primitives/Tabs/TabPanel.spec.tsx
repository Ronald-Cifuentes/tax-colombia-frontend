import { render, screen } from '@testing-library/react'
import { TabPanel } from './TabPanel'

describe('TabPanel', () => {
  it('identifies itself through the tab that controls it', () => {
    render(
      <>
        <span id='production-list-tab'>Listado</span>
        <TabPanel idPrefix='production' tabId='list'>
          documentos
        </TabPanel>
      </>
    )

    expect(screen.getByRole('tabpanel', { name: 'Listado' })).toHaveAttribute(
      'id',
      'production-list-panel'
    )
  })
})
