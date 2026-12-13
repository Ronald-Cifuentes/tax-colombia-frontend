import type { FC } from 'react'
import { translate as t } from '../texts'
import { BulkUploadModal } from './BulkUploadModal'
import { CreditNoteModal } from './CreditNoteModal'
import { CufeModal } from './CufeModal'
import { JsonModal } from './JsonModal'
import { StateModal } from './StateModal'
import { XmlQueryModal } from './XmlQueryModal'
import type { DocumentDialogsProps } from './types'

export const DocumentDialogs: FC<DocumentDialogsProps> = ({
  dialog,
  company,
  documents,
  creditResolutions,
  onClose,
  onChanged,
}) => {
  if (!dialog) return null
  switch (dialog.kind) {
    case 'response':
      return (
        <JsonModal
          title={t('documents.responseTitle')}
          content={JSON.stringify(dialog.content, null, 2)}
          onClose={onClose}
        />
      )
    case 'cufe':
      return <CufeModal cufe={dialog.cufe} onClose={onClose} />
    case 'xml':
      return (
        <XmlQueryModal nit={company.identificationNumber} cufe={dialog.cufe} onClose={onClose} />
      )
    case 'state':
      return <StateModal documentId={dialog.documentId} onClose={onClose} onChanged={onChanged} />
    case 'credit-note': {
      const document = documents.find(candidate => candidate.id === dialog.documentId)
      return document ? (
        <CreditNoteModal
          company={company}
          document={document}
          resolutions={creditResolutions}
          onClose={onClose}
          onChanged={onChanged}
        />
      ) : null
    }
    default:
      return <BulkUploadModal company={company} onClose={onClose} onChanged={onChanged} />
  }
}
