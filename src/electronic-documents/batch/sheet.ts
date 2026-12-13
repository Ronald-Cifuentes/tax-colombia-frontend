import { normalizeRow } from './values'

export async function readSheetRows(
  file: Blob,
  formattedValues: boolean
): Promise<Record<string, unknown>[]> {
  const { read, utils } = await import('xlsx')
  const workbook = read(new Uint8Array(await file.arrayBuffer()), {
    type: 'array',
    cellDates: true,
    dateNF: 'yyyy-mm-dd',
  })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = formattedValues
    ? utils.sheet_to_json<Record<string, unknown>>(sheet, { raw: false, dateNF: 'yyyy-mm-dd' })
    : utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null })
  return rows.map(normalizeRow)
}
