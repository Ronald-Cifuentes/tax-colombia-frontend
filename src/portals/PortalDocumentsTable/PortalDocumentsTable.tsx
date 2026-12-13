import type { FC, ReactElement } from 'react'
import { FaDownload, FaEnvelope, FaRss } from 'react-icons/fa'
import { translate as t } from '../texts'
import { SALES_INVOICE_TYPE_DOCUMENT_ID } from '../consts'
import { attachmentFiles, downloadUrl } from '../functions'
import type { PortalDocumentsTableProps } from './types'
import styles from './styles.module.scss'

export const PortalDocumentsTable: FC<PortalDocumentsTableProps> = ({
  documents,
  columns,
  companyNit,
  onSend,
  onTacitAccept,
}) => (
  <div className={styles.scroll}>
    <table
      className={[styles.table, columns === 'customer' ? styles.light : styles.dark].join(' ')}
    >
      <thead>
        <tr>
          <th scope='col'>{t('portals.documentType')}</th>
          <th scope='col'>{t('portals.date')}</th>
          {columns === 'owner' && <th scope='col'>{t('portals.companyNit')}</th>}
          {columns !== 'customer' && <th scope='col'>{t('portals.customerId')}</th>}
          <th scope='col'>{t('portals.prefix')}</th>
          <th scope='col'>
            {columns === 'customer' ? t('portals.numberAccent') : t('portals.number')}
          </th>
          <th scope='col'>XML</th>
          <th scope='col'>PDF</th>
          <th scope='col'>{columns === 'seller' ? 'Attached Document' : 'AttachedDocument'}</th>
          <th scope='col'>ZipAtt</th>
          {columns === 'seller' && <th scope='col'>{t('portals.tacitAcceptance')}</th>}
          <th scope='col'>{t('portals.send')}</th>
        </tr>
      </thead>
      <tbody>
        {documents.map(document => {
          const nit = companyNit ?? document.companyNit
          const { attached, zip } = attachmentFiles(document)
          const link = (file: string, label: string): ReactElement => (
            <a
              className={styles.icon}
              href={downloadUrl(nit, file)}
              title={label}
              aria-label={`${label} ${document.prefix}${document.number}`}
            >
              <FaDownload aria-hidden='true' />
            </a>
          )
          return (
            <tr key={document.id}>
              <td>{document.typeDocumentName}</td>
              <td>{document.dateIssue}</td>
              {columns === 'owner' && <td>{document.companyNit}</td>}
              {columns !== 'customer' && <td>{document.customer}</td>}
              <td>{document.prefix}</td>
              <td>{document.number}</td>
              <td>{link(document.xml, t('portals.downloadXml'))}</td>
              <td>{link(document.pdf, t('portals.downloadPdf'))}</td>
              <td>{link(attached, t('portals.downloadAttached'))}</td>
              <td>{link(zip, t('portals.downloadZip'))}</td>
              {columns === 'seller' && (
                <td>
                  {document.tacitlyAccepted ? (
                    <FaRss className={styles.accepted} aria-label={t('portals.tacitDone')} />
                  ) : (
                    document.typeDocumentId === SALES_INVOICE_TYPE_DOCUMENT_ID && (
                      <button
                        type='button'
                        className={styles.legacy}
                        title={t('portals.tacitHelp')}
                        aria-label={t('portals.tacitAcceptance')}
                        onClick={() => onTacitAccept?.(document)}
                      >
                        <FaRss aria-hidden='true' />
                      </button>
                    )
                  )}
                </td>
              )}
              <td>
                <button
                  type='button'
                  className={styles.legacy}
                  aria-label={t('portals.sendEmail', {
                    document: `${document.prefix}${document.number}`,
                  })}
                  onClick={() => onSend(document)}
                >
                  <FaEnvelope aria-hidden='true' />
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
)
