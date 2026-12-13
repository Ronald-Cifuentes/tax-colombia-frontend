import { focusSibling } from './functions'

describe('focusSibling', () => {
  it('does nothing when focus is outside a menu', () => {
    expect(() => focusSibling(null, 1)).not.toThrow()
  })
})
