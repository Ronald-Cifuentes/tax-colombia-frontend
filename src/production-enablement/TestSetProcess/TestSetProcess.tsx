import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'
import { Alert, Button, Spinner, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { runProcessStep } from '../adapters/enablement-api'
import type { StepState } from '../types'
import type { TestSetProcessProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const TestSetProcess: FC<TestSetProcessProps> = ({ nit }) => {
  useSignals()
  const steps = useSignal<readonly StepState[]>([])
  const final = useSignal<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const show = (index: number, state: StepState): void => {
    setSignal(
      steps,
      steps.value.map((current, position) => (position === index ? state : current))
    )
  }

  const fail = (index: number, message: string): void => {
    show(index, { status: 'error', message })
    setSignal(final, { tone: 'danger', text: message })
  }

  const start = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const testSetId = formText(event.currentTarget, 'test_set_id')
    setSignal(steps, [{ status: 'loading' }, { status: 'idle' }, { status: 'idle' }])
    setSignal(final, null)
    try {
      const sent = await runProcessStep(nit, { step: 1, testSetId })
      if (sent.error) {
        fail(0, sent.error)
        return
      }
      show(0, { status: 'success', message: t('enablement.processSent') })
      show(1, { status: 'loading' })
      const checked = await runProcessStep(nit, { step: 2, testSetId, zipkey: sent.zipkey })
      if (checked.error) {
        fail(1, checked.error)
        return
      }
      show(1, { status: 'success', message: t('enablement.processChecked') })
      show(2, { status: 'loading' })
      const switched = await runProcessStep(nit, { step: 3, testSetId })
      if (switched.error) {
        fail(2, switched.error)
        return
      }
      show(2, { status: 'success', message: t('enablement.processSwitched') })
      setSignal(final, { tone: 'success', text: t('enablement.processDone') })
    } catch {
      fail(0, t('enablement.processUnexpected'))
    }
  }

  const titles = [
    t('enablement.processStep1'),
    t('enablement.processStep2'),
    t('enablement.processStep3'),
  ]

  return (
    <>
      <form onSubmit={start} autoComplete='off'>
        <TextField
          id='test_set_id'
          name='test_set_id'
          label={t('enablement.testSet')}
          placeholder={t('enablement.testSetPlaceholder')}
          required
        />
        <Button type='submit' className={styles.start}>
          {t('enablement.startProcess')}
        </Button>
      </form>
      {steps.value.length > 0 && (
        <ol className={styles.steps}>
          {steps.value.map((state, index) => (
            <li key={titles[index]} className={styles.step}>
              <strong>{titles[index]}</strong>
              <div aria-live='polite'>
                {state.status === 'loading' && (
                  <span className={styles.info}>
                    <Spinner label={t('enablement.processing')} /> {t('enablement.processing')}
                  </span>
                )}
                {state.status === 'success' && (
                  <span className={styles.success}>
                    <FaCheckCircle aria-hidden='true' /> {state.message}
                  </span>
                )}
                {state.status === 'error' && (
                  <span className={styles.error}>
                    <FaTimesCircle aria-hidden='true' /> {state.message}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      {final.value && <Alert tone={final.value.tone}>{final.value.text}</Alert>}
    </>
  )
}
