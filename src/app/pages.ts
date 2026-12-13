import { lazy } from 'react'

export const CompaniesPage = lazy(() =>
  import('../companies').then(module => ({ default: module.CompaniesPage }))
)

export const CompanyRecordsPage = lazy(() =>
  import('../companies').then(module => ({ default: module.CompanyRecordsPage }))
)

export const ToolsPage = lazy(() =>
  import('../api-documentation').then(module => ({ default: module.ToolsPage }))
)

export const SwaggerPage = lazy(() =>
  import('../api-documentation').then(module => ({ default: module.SwaggerPage }))
)

export const EmailSettingsPage = lazy(() =>
  import('../email-settings').then(module => ({ default: module.EmailSettingsPage }))
)

export const ResolutionsPage = lazy(() =>
  import('../resolutions').then(module => ({ default: module.ResolutionsPage }))
)

export const ProductionPage = lazy(() =>
  import('../production-enablement').then(module => ({ default: module.ProductionPage }))
)

export const EnablementPage = lazy(() =>
  import('../production-enablement').then(module => ({ default: module.EnablementPage }))
)

export const CompanyDocumentsPage = lazy(() =>
  import('../electronic-documents').then(module => ({ default: module.CompanyDocumentsPage }))
)

export const DocumentRecordsPage = lazy(() =>
  import('../electronic-documents').then(module => ({ default: module.DocumentRecordsPage }))
)

export const CompanyEventsPage = lazy(() =>
  import('../radian-events').then(module => ({ default: module.CompanyEventsPage }))
)

export const TaxesPage = lazy(() =>
  import('../taxes').then(module => ({ default: module.TaxesPage }))
)

export const RegistrationPage = lazy(() =>
  import('../company-registration').then(module => ({ default: module.RegistrationPage }))
)

export const LogViewerPage = lazy(() =>
  import('../logs').then(module => ({ default: module.LogViewerPage }))
)

export const OwnerLoginPage = lazy(() =>
  import('../portals').then(module => ({ default: module.OwnerLoginPage }))
)

export const OwnerDocumentsPage = lazy(() =>
  import('../portals').then(module => ({ default: module.OwnerDocumentsPage }))
)

export const OwnerPasswordPage = lazy(() =>
  import('../portals').then(module => ({ default: module.OwnerPasswordPage }))
)

export const SellerLoginPage = lazy(() =>
  import('../portals').then(module => ({ default: module.SellerLoginPage }))
)

export const SellerDocumentsPage = lazy(() =>
  import('../portals').then(module => ({ default: module.SellerDocumentsPage }))
)

export const SellerEventsPage = lazy(() =>
  import('../portals').then(module => ({ default: module.SellerEventsPage }))
)

export const SellerReceptionPage = lazy(() =>
  import('../portals').then(module => ({ default: module.SellerReceptionPage }))
)

export const SellerPasswordPage = lazy(() =>
  import('../portals').then(module => ({ default: module.SellerPasswordPage }))
)

export const CustomerLoginPage = lazy(() =>
  import('../portals').then(module => ({ default: module.CustomerLoginPage }))
)

export const CustomerDocumentsPage = lazy(() =>
  import('../portals').then(module => ({ default: module.CustomerDocumentsPage }))
)

export const CustomerPasswordPage = lazy(() =>
  import('../portals').then(module => ({ default: module.CustomerPasswordPage }))
)

export const PasswordRecoveryPage = lazy(() =>
  import('../portals').then(module => ({ default: module.PasswordRecoveryPage }))
)

export const AcceptRejectPage = lazy(() =>
  import('../portals').then(module => ({ default: module.AcceptRejectPage }))
)
