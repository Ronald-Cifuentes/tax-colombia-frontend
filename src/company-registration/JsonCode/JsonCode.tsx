import type { FC } from 'react'
import { highlightJson } from '../invoice-json'
import type { JsonCodeProps } from './types'
import styles from './styles.module.scss'

export const JsonCode: FC<JsonCodeProps> = ({ code, className }) => (
  <pre className={[styles.code, className].join(' ')}>
    {highlightJson(code).map((token, index) =>
      token.kind === 'plain' ? (
        token.text
      ) : (
        <span key={`${index}-${token.kind}`} className={styles[token.kind]}>
          {token.text}
        </span>
      )
    )}
  </pre>
)
