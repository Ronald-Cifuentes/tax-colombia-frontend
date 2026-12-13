const SIMPLE_RESOLUTION_CODES = new Set(['91', '92', '93', '94'])

export const PAGE_TYPE_DOCUMENT_CODES = [
  '01',
  '02',
  '03',
  '91',
  '92',
  '93',
  '94',
  '1',
  '2',
  '05',
  '95',
]

export function isSimpleResolution(code: string | undefined): boolean {
  return SIMPLE_RESOLUTION_CODES.has(code ?? '')
}
