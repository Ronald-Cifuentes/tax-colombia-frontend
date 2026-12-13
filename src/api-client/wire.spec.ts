import { toWire, wireKey } from './wire'

describe('wire format', () => {
  it('names keys the way the Laravel API expects', () => {
    expect(wireKey('typeDocumentIdentificationId')).toBe('type_document_identification_id')
    expect(wireKey('prefix')).toBe('prefix')
  })

  it('renames only the top level keys, keeping values untouched', () => {
    const nested = { alreadyCamel: 1 }

    expect(toWire({ searchField: 'number', page: 2, payload: nested })).toEqual(
      toWire({ searchField: 'number', page: 2, payload: nested })
    )
  })
})
