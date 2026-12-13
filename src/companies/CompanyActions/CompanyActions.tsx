import type { FC } from 'react'
import { useLocation } from 'wouter'
import {
  TbDeviceMobile,
  TbDots,
  TbEdit,
  TbFileDescription,
  TbMail,
  TbServer,
  TbUsersGroup,
} from 'react-icons/tb'
import { ActionMenu, Badge } from '../../design-system'
import { translate as t } from '../texts'
import type { CompanyActionsProps } from './types'

export const CompanyActions: FC<CompanyActionsProps> = ({ company, onEdit }) => {
  const [, navigate] = useLocation()
  const enterprise = <Badge tone='enterprise'>{t('common.enterprise')}</Badge>

  return (
    <ActionMenu
      label={t('companies.actionsFor', { name: company.userName })}
      trigger={<TbDots size={24} aria-hidden='true' />}
      items={[
        { id: 'edit', label: t('companies.edit'), icon: <TbEdit size={16} />, onSelect: onEdit },
        {
          id: 'documents',
          label: t('companies.electronicDocuments'),
          icon: <TbFileDescription size={16} />,
          dividerBefore: true,
          onSelect: () => navigate(`/companies/${company.identificationNumber}/production`),
        },
        {
          id: 'users',
          label: t('companies.users'),
          icon: <TbUsersGroup size={16} />,
          badge: enterprise,
        },
        {
          id: 'email',
          label: t('companies.configureEmail'),
          icon: <TbMail size={16} />,
          onSelect: () => navigate(`/companies/${company.id}/configuration/email`),
        },
        {
          id: 'app',
          label: t('companies.appAccess'),
          icon: <TbDeviceMobile size={16} />,
          badge: enterprise,
        },
        {
          id: 'storage',
          label: t('companies.storage'),
          icon: <TbServer size={16} />,
          badge: enterprise,
          dividerBefore: true,
        },
      ]}
    />
  )
}
