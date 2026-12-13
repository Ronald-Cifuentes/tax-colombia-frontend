export type MainTab = 'invoice' | 'support' | 'event'

export type SubTab = 'list' | 'production' | 'resolutions'

export interface ProductionPageProps {
  family?: MainTab
}
