import { TYPE_DOCUMENTS } from '../../testing/fixtures'
import { documentFilterFields, readQuery, writeQuery } from './functions'

describe('documentFilterFields', () => {
  it('offers the document types allowed in the scope', () => {
    const fields = documentFilterFields('support', TYPE_DOCUMENTS)

    expect(fields.map(field => field.key)).toEqual([
      'number',
      'prefix',
      'client',
      'date',
      'type',
      'state',
      'ambient',
    ])
    expect(fields[4].options).toEqual([{ value: '11', label: 'Documento Soporte Electrónico' }])
    expect(documentFilterFields('all', TYPE_DOCUMENTS)[4].options).toHaveLength(3)
  })

  it('drops the type filter when no type applies', () => {
    expect(documentFilterFields('invoice', []).map(field => field.key)).not.toContain('type')
  })
})

describe('query parameters', () => {
  it('reads the scope prefixed parameters with defaults', () => {
    expect(
      readQuery(
        'invoice',
        new URLSearchParams(
          'invoice_search_field=date&invoice_search=a&invoice_search_to=b&invoice_page=3'
        )
      )
    ).toEqual({
      field: 'date',
      term: 'a',
      to: 'b',
      page: 3,
    })
    expect(readQuery('all', new URLSearchParams())).toEqual({
      field: 'number',
      term: '',
      to: '',
      page: 1,
    })
  })

  it('writes only meaningful parameters, preserving the others', () => {
    const next = writeQuery('support', new URLSearchParams('invoice_page=2&support_search=x'), {
      field: 'number',
      term: '',
      to: '',
      page: 1,
    })

    expect(next.toString()).toBe('invoice_page=2&support_search_field=number')
    expect(
      writeQuery('support', next, { field: 'date', term: 'a', to: 'b', page: 4 }).get(
        'support_page'
      )
    ).toBe('4')
  })
})
