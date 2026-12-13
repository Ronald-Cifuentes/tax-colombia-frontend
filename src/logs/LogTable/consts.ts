import { TbArrowsSort, TbSortAscending, TbSortDescending } from 'react-icons/tb'
import type { SortIndicator, SortState } from './types'

export const SORT_INDICATORS: Record<SortState, SortIndicator> = {
  asc: { Icon: TbSortAscending, ariaSort: 'ascending' },
  desc: { Icon: TbSortDescending, ariaSort: 'descending' },
  none: { Icon: TbArrowsSort, ariaSort: 'none' },
}
