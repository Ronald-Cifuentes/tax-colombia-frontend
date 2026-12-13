import { Suspense, type FC } from 'react'
import { useLocation } from 'wouter'
import { AccountMenu, RequireSession } from '../authentication'
import { translate as t } from './texts'
import { AdminLayout } from '../layouts'
import { BRAND } from './consts'
import { companyMenu, defaultMenu } from './functions'
import type { AdminAreaProps } from './types'

export const AdminArea: FC<AdminAreaProps> = ({ menu, children }) => {
  const [path] = useLocation()

  return (
    <RequireSession>
      {user => (
        <AdminLayout
          brand={BRAND}
          menu={menu === 'company' ? companyMenu(path) : defaultMenu(path)}
          navigationLabel={t('navigation.menuLabel')}
          menuToggleLabel={t('navigation.toggleMenu')}
          account={<AccountMenu user={user} />}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </AdminLayout>
      )}
    </RequireSession>
  )
}
