import { Fragment, type FC } from 'react'
import type { StepperProps } from './types'
import styles from './styles.module.scss'

export const Stepper: FC<StepperProps> = ({ steps, current, label, icons }) =>
  icons ? (
    <ol className={styles.trail} aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={step}
          className={[
            styles.trailItem,
            index < current ? styles.completed : '',
            index === current ? styles.active : '',
          ].join(' ')}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className={styles.trailHead}>
            <span className={styles.trailIcon}>{icons[index]}</span>
            <span className={styles.trailLine} aria-hidden='true' />
          </span>
          <span className={styles.trailTitle}>{step}</span>
        </li>
      ))}
    </ol>
  ) : (
    <ol className={styles.stepper} aria-label={label}>
      {steps.map((step, index) => (
        <Fragment key={step}>
          {index > 0 && (
            <li
              className={[styles.line, index <= current ? styles.lineDone : ''].join(' ')}
              aria-hidden='true'
            />
          )}
          <li
            className={[
              styles.item,
              index < current ? styles.completed : '',
              index === current ? styles.active : '',
            ].join(' ')}
            aria-current={index === current ? 'step' : undefined}
          >
            <span className={styles.circle}>{index + 1}</span>
            <span className={styles.label}>{step}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  )
