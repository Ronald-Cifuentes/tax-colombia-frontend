import type { CompanyFilterField, CompanySummary } from './types'

const FILTERED_TEXT: Readonly<Record<CompanyFilterField, (company: CompanySummary) => string>> = {
  nit: company => `${company.identificationNumber}-${company.dv}`,
  email: company => company.userEmail,
  name: company => company.userName,
}

export function matchesFilter(
  company: CompanySummary,
  field: CompanyFilterField,
  text: string
): boolean {
  return FILTERED_TEXT[field](company).toLowerCase().includes(text.toLowerCase().trim())
}
