export type PageSlot = number | 'leading-gap' | 'trailing-gap'

export interface PaginationProps {
  currentPage: number
  lastPage: number
  onSelect: (page: number) => void
  label: string
  previousLabel: string
  nextLabel: string
}
