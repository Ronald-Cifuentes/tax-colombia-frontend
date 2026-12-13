import type { FC } from 'react'
import { Router } from 'wouter'
import { translate as t } from './texts'
import { NotificationStack } from '../notifications'
import { AppErrorBoundary } from './AppErrorBoundary'
import { AppRoutes } from './AppRoutes'

export const App: FC = () => (
  <AppErrorBoundary>
    <Router>
      <AppRoutes />
    </Router>
    <NotificationStack closeLabel={t('common.close')} />
  </AppErrorBoundary>
)
