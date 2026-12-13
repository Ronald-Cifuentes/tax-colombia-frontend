import { ApiError } from '../api-client'
import {
  attachmentFiles,
  downloadUrl,
  isUnauthenticated,
  noticeFrom,
  readSearch,
  writeSearch,
} from './functions'

const DOCUMENT = {
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura',
  dateIssue: '2026-12-11',
  companyNit: '900123456',
  customer: '900765432',
  prefix: 'SETP',
  number: '990000001',
  xml: 'a.xml',
  pdf: 'a.pdf',
  tacitlyAccepted: false,
}

describe('portal helpers', () => {
  it('builds public download links and attachment names', () => {
    expect(downloadUrl('900123456', 'a.xml')).toBe('/api/download/900123456/a.xml')
    expect(attachmentFiles(DOCUMENT)).toEqual({
      attached: 'Attachment-SETP990000001.xml',
      zip: 'ZipAttachm-SETP990000001.xml',
    })
  })

  it('reads and writes the legacy search query', () => {
    expect(readSearch(new URLSearchParams('searchfield=7&searchvalue=900&page=2'))).toEqual({
      field: '7',
      value: '900',
      page: 2,
    })
    expect(readSearch(new URLSearchParams())).toEqual({ field: '', value: '', page: 1 })
    expect(writeSearch({ field: '7', value: '900', page: 2 })).toBe(
      'searchfield=7&searchvalue=900&page=2'
    )
    expect(writeSearch({ field: '', value: '', page: 1 })).toBe('')
  })

  it('recognises an expired portal session', () => {
    expect(isUnauthenticated(new ApiError(401, {}))).toBe(true)
    expect(isUnauthenticated(new ApiError(500, {}))).toBe(false)
    expect(isUnauthenticated(new Error('x'))).toBe(false)
  })

  it('turns server answers into portal notices', () => {
    const fallback = { title: 'T', message: 'M' }

    expect(
      noticeFrom(new ApiError(404, { message: 'No existe', title: 'Error' } as never), fallback)
    ).toEqual({ title: 'Error', message: 'No existe' })
    expect(noticeFrom(new ApiError(500, {}), fallback)).toEqual(fallback)
    expect(noticeFrom(new Error('x'), fallback)).toEqual(fallback)
  })
})
