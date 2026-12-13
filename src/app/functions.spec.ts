import { companyMenu, defaultMenu } from './functions'

describe('menus', () => {
  it('highlights the current administration section', () => {
    expect(defaultMenu('/home').map(entry => [entry.id, entry.isActive])).toEqual([
      ['companies', true],
      ['tools', false],
      ['logs', false],
    ])
    expect(defaultMenu('/tools')[1].isActive).toBe(true)
    expect(defaultMenu('/tools')[2].opensInNewTab).toBe(true)
  })

  it('points the company menu at the company in the address', () => {
    expect(
      companyMenu('/company/900123456/events').map(entry => [entry.href, entry.isActive])
    ).toEqual([
      ['/company/900123456', false],
      ['/company/900123456/events', true],
    ])
    expect(companyMenu('/company/900123456')[0].isActive).toBe(true)
  })
})
