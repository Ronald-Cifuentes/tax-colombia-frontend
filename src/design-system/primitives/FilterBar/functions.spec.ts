import { searchDisplay } from './functions'

describe('searchDisplay', () => {
  it('shows the raw term of a choice without options', () => {
    expect(
      searchDisplay({ key: 'k', label: 'K', control: 'select' }, { field: 'k', term: 'x', to: '' })
    ).toBe('x')
  })
})
