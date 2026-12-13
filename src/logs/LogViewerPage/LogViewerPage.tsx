import type { FC, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCalendar, FaDownload, FaSyncAlt, FaTrash } from 'react-icons/fa'
import { errorMessage, serverMessage, useRemoteData } from '../../api-client'
import { saveFile } from '../../browser'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { clearFlag, readFlag, setFlag } from '../../storage'
import { cleanLog, deleteLog, downloadLog, fetchLogBook } from '../adapters/logs-api'
import { DARK_MODE_STORAGE_KEY } from '../consts'
import { LogTable } from '../LogTable'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const LogViewerPage: FC = () => {
  useSignals()
  const file = useSignal<string | null>(null)
  const dark = useSignal(readFlag(DARK_MODE_STORAGE_KEY))
  const book = useRemoteData(`logs-${file.value ?? ''}`, () => fetchLogBook(file.value))
  const state = book.state.value
  const current = state.status === 'ready' ? state.data.currentFile : null

  const switchTheme = (enabled: boolean): void => {
    setSignal(dark, enabled)
    if (enabled) setFlag(DARK_MODE_STORAGE_KEY)
    else clearFlag(DARK_MODE_STORAGE_KEY)
  }

  const act = async (action: (name: string) => Promise<unknown>, name: string): Promise<void> => {
    if (!globalThis.confirm(t('logs.confirm'))) return
    try {
      await action(name)
      setSignal(file, null)
      book.reload()
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  const download = async (name: string): Promise<void> => {
    try {
      const downloaded = await downloadLog(name)
      saveFile(downloaded.blob, downloaded.filename)
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  const content = (): ReactElement => (
    <>
      {state.status === 'failed' && (
        <div className={styles.alert} role='alert'>
          {t('common.loadFailed', { reason: errorMessage(state.error) })}
        </div>
      )}
      {state.status === 'ready' && state.data.entries === null && (
        <div className={styles.alert} role='alert'>
          {t('logs.tooBig')}
        </div>
      )}
      {state.status === 'ready' && state.data.entries !== null && (
        <LogTable key={current} entries={state.data.entries} />
      )}
    </>
  )

  return (
    <div className={[styles.viewer, dark.value ? styles.dark : ''].join(' ')}>
      <aside className={styles.sidebar}>
        <h1 className={styles.title}>
          <FaCalendar aria-hidden='true' /> {t('logs.title')}
        </h1>
        <p className={styles.muted}>
          <i>{t('logs.author')}</i>
        </p>
        <label className={styles.switch}>
          <input
            type='checkbox'
            role='switch'
            checked={dark.value}
            onChange={event => switchTheme(event.target.checked)}
          />
          {t('logs.darkMode')}
        </label>
        <nav className={styles.files} aria-label={t('logs.files')}>
          {state.status === 'ready' &&
            state.data.files.map(name => (
              <button
                key={name}
                type='button'
                className={[styles.file, name === current ? styles.active : ''].join(' ')}
                aria-current={name === current ? 'true' : undefined}
                onClick={() => setSignal(file, name)}
              >
                {name}
              </button>
            ))}
        </nav>
      </aside>
      <main className={styles.content}>
        {content()}
        {current && (
          <div className={styles.actions}>
            <button type='button' className={styles.link} onClick={() => void download(current)}>
              <FaDownload aria-hidden='true' /> {t('logs.download')}
            </button>
            <span aria-hidden='true'>-</span>
            <button
              type='button'
              className={styles.link}
              onClick={() => void act(cleanLog, current)}
            >
              <FaSyncAlt aria-hidden='true' /> {t('logs.clean')}
            </button>
            <span aria-hidden='true'>-</span>
            <button
              type='button'
              className={styles.link}
              onClick={() => void act(deleteLog, current)}
            >
              <FaTrash aria-hidden='true' /> {t('logs.delete')}
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
