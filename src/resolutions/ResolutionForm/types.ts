import type { ReactNode } from 'react'
import type { Signal } from '@preact/signals-react'
import type { CatalogEntry } from '../../catalogs'
import type { Resolution, ResolutionPrefill } from '../types'

type ResolutionFormMode = 'create' | 'edit'

export interface ResolutionFormProps {
  formId: string
  nit: string
  mode: ResolutionFormMode
  typeDocuments: readonly CatalogEntry[]
  busy: Signal<boolean>
  onSaved: () => void
  resolution?: Resolution
  prefill?: ResolutionPrefill
  defaultTypeDocumentId?: number
  markRequired?: boolean
  technicalKeyApplies?: boolean
  children?: ReactNode
}
