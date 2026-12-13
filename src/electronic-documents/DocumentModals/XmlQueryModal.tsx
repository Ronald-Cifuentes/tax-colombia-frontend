import type { FC } from 'react'
import { ApiError, useRemoteData } from '../../api-client'
import { translate as t } from '../texts'
import { fetchDocumentXml } from '../adapters/documents-api'
import { JsonModal } from './JsonModal'
import type { XmlQueryModalProps } from './types'

export const XmlQueryModal: FC<XmlQueryModalProps> = ({ nit, cufe, onClose }) => {
  const { state } = useRemoteData(`xml-${cufe}`, () => fetchDocumentXml(nit, cufe))
  const current = state.value
  if (current.status === 'loading') return null
  const content =
    current.status === 'ready'
      ? JSON.stringify(current.data, null, 2)
      : t('documents.queryFailed', {
          status: current.error instanceof ApiError ? current.error.status : 0,
          reason: current.error instanceof Error ? current.error.message : '',
        })
  return <JsonModal title={t('documents.xmlTitle')} content={content} onClose={onClose} />
}
