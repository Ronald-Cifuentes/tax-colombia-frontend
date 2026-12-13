import { utils, write } from 'xlsx'
import { readSheetRows } from './sheet'

function workbook(rows: unknown[][]): Blob {
  const book = utils.book_new()
  utils.book_append_sheet(book, utils.aoa_to_sheet(rows), 'Facturas')
  const bytes = write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  const blob = new Blob([bytes])
  Object.defineProperty(blob, 'arrayBuffer', { value: async () => bytes })
  return blob
}

describe('readSheetRows', () => {
  it('reads formatted values with normalised headers', async () => {
    const rows = await readSheetRows(
      workbook([
        [' Number ', 'Prefix'],
        [1, 'SETP'],
      ]),
      true
    )

    expect(rows).toEqual([{ number: '1', prefix: 'SETP' }])
  })

  it('reads raw values keeping empty cells', async () => {
    const rows = await readSheetRows(
      workbook([
        ['number', 'notes'],
        [1, null],
      ]),
      false
    )

    expect(rows).toEqual([{ number: 1, notes: null }])
  })
})
