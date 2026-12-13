import { FaCalendarCheck, FaListAlt } from 'react-icons/fa'
import { TbBook, TbBug, TbBuildingFactory2 } from 'react-icons/tb'
import { translate as t } from './texts'
import type { MenuEntry } from '../layouts'

export function defaultMenu(path: string): MenuEntry[] {
  return [
    {
      id: 'companies',
      label: t('navigation.companies'),
      href: '/home',
      icon: TbBuildingFactory2,
      isActive: path === '/home',
    },
    {
      id: 'tools',
      label: t('navigation.documentation'),
      href: '/tools',
      icon: TbBook,
      isActive: path === '/tools',
    },
    {
      id: 'logs',
      label: t('navigation.logs'),
      href: '/logs',
      icon: TbBug,
      isActive: false,
      opensInNewTab: true,
    },
  ]
}

export function companyMenu(path: string): MenuEntry[] {
  const [, , nit] = path.split('/')
  const documents = `/company/${nit}`
  const events = `/company/${nit}/events`
  return [
    {
      id: 'documents',
      label: t('navigation.documentList'),
      href: documents,
      icon: FaListAlt,
      isActive: path === documents,
    },
    {
      id: 'events',
      label: t('navigation.radianEvents'),
      href: events,
      icon: FaCalendarCheck,
      isActive: path === events,
    },
  ]
}
