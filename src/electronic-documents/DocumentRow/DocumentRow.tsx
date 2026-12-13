import type { FC } from 'react'
import { resolveUrl } from '../../api-client'
import { Button, LinkButton } from '../../design-system'
import { translate as t } from '../texts'
import { roundAmount } from '../amounts'
import { HABILITATION_AMBIENT } from '../DocumentsList/consts'
import { clientIdentity, clientName } from './functions'
import type { DocumentRowProps } from './types'
import styles from './styles.module.scss'

export const DocumentRow: FC<DocumentRowProps> = ({
  document,
  position,
  canCreditNote,
  onOpen,
}) => (
  <tr>
    <td>{position}</td>
    <td className={styles.stack}>
      {document.responseDian !== null && (
        <Button
          size='xs'
          onClick={() => onOpen({ kind: 'response', content: document.responseDian })}
        >
          {t('documents.dianResponse')}
        </Button>
      )}
      {document.cufe && (
        <>
          <Button size='xs' onClick={() => onOpen({ kind: 'cufe', cufe: String(document.cufe) })}>
            {t('documents.showCufe')}
          </Button>
          <Button size='xs' onClick={() => onOpen({ kind: 'xml', cufe: String(document.cufe) })}>
            {t('documents.queryXml')}
          </Button>
        </>
      )}
      {!document.isValid && (
        <Button size='xs' onClick={() => onOpen({ kind: 'state', documentId: document.id })}>
          {t('documents.state')}
        </Button>
      )}
    </td>
    <td className={styles.stack}>
      <LinkButton
        size='xs'
        variant='success'
        href={resolveUrl(`/api/view/${document.companyNit}/${document.xml}`)}
        target='_blank'
        rel='noopener noreferrer'
      >
        XML
      </LinkButton>
      <LinkButton
        size='xs'
        variant='success'
        href={resolveUrl(`/api/view/${document.companyNit}/${document.pdf}`)}
        target='_blank'
        rel='noopener noreferrer'
      >
        PDF
      </LinkButton>
    </td>
    <td>
      {document.ambientId === HABILITATION_AMBIENT
        ? t('common.habilitation')
        : t('common.production')}
    </td>
    <td className={styles.centered}>{document.isValid ? t('documents.yes') : t('documents.no')}</td>
    <td>{document.dateIssue}</td>
    <td>{`${document.prefix}${document.number}`}</td>
    <td>
      {clientName(document.client)}
      <br />
      {clientIdentity(document.client)}
    </td>
    <td>{document.typeDocumentName}</td>
    <td className={styles.amount}>{roundAmount(document.totalTax)}</td>
    <td className={styles.amount}>{roundAmount(document.subtotal)}</td>
    <td className={styles.amount}>{roundAmount(document.total)}</td>
    <td>
      {canCreditNote && (
        <Button
          size='xs'
          variant='info'
          onClick={() => onOpen({ kind: 'credit-note', documentId: document.id })}
        >
          {t('documents.creditNote')}
        </Button>
      )}
    </td>
  </tr>
)
