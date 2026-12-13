import type { FC } from 'react'
import { panelId, tabId } from './functions'
import type { TabPanelProps } from './types'

export const TabPanel: FC<TabPanelProps> = ({ idPrefix, tabId: id, children, className }) => (
  <div
    role='tabpanel'
    id={panelId(idPrefix, id)}
    aria-labelledby={tabId(idPrefix, id)}
    className={className}
  >
    {children}
  </div>
)
