import type { FC } from 'react'
import { useLocation } from 'wouter'
import { TbLogout } from 'react-icons/tb'
import { copyText } from '../../browser'
import { ActionMenu, type ActionMenuItem } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { nameInitials } from '../initials'
import { signOut } from '../session-actions'
import { PLATFORM_OWNER_ID, TOKEN_NOTICE_MILLISECONDS } from './consts'
import type { AccountMenuProps } from './types'
import styles from './styles.module.scss'

export const AccountMenu: FC<AccountMenuProps> = ({ user }) => {
  const [, navigate] = useLocation()

  const copyToken: ActionMenuItem = {
    id: 'copy-token',
    label: t('authentication.copyToken'),
    onSelect: () => {
      void copyText(user.apiToken).then(
        () => notify('success', t('authentication.tokenCopied'), TOKEN_NOTICE_MILLISECONDS),
        () => notify('error', t('common.copyFailed'))
      )
    },
  }
  const logout: ActionMenuItem = {
    id: 'sign-out',
    label: t('authentication.signOut'),
    icon: <TbLogout size={20} />,
    dividerBefore: user.id !== PLATFORM_OWNER_ID,
    onSelect: () => {
      void signOut().then(() => navigate('/login', { replace: true }))
    },
  }

  return (
    <ActionMenu
      className={styles.account}
      triggerClassName={styles.trigger}
      label={t('authentication.accountMenu', { name: user.name })}
      trigger={<span className={styles.initials}>{nameInitials(user.name)}</span>}
      heading={
        <>
          <strong className={styles.name}>{user.name}</strong>
          <span className={styles.email}>{user.email}</span>
        </>
      }
      items={user.id === PLATFORM_OWNER_ID ? [logout] : [copyToken, logout]}
    />
  )
}
