import { Suspense, type FC, type ReactElement } from 'react'
import { Route, Switch } from 'wouter'
import { GuestOnly, LoginPage, RequireSession } from '../authentication'
import { AdminArea } from './AdminArea'
import { NotFoundPage } from './NotFoundPage'
import type { MenuKind } from './types'
import {
  AcceptRejectPage,
  CompaniesPage,
  CustomerDocumentsPage,
  CustomerLoginPage,
  CustomerPasswordPage,
  LogViewerPage,
  OwnerDocumentsPage,
  OwnerLoginPage,
  OwnerPasswordPage,
  PasswordRecoveryPage,
  RegistrationPage,
  SellerDocumentsPage,
  SellerEventsPage,
  SellerLoginPage,
  SellerPasswordPage,
  SellerReceptionPage,
  CompanyDocumentsPage,
  CompanyEventsPage,
  CompanyRecordsPage,
  DocumentRecordsPage,
  EmailSettingsPage,
  EnablementPage,
  ProductionPage,
  ResolutionsPage,
  SwaggerPage,
  TaxesPage,
  ToolsPage,
} from './pages'

export const AppRoutes: FC = () => {
  const portal = (path: string, page: ReactElement): ReactElement => (
    <Route key={path} path={path}>
      <Suspense fallback={null}>{page}</Suspense>
    </Route>
  )
  const admin = (path: string, page: ReactElement, menu: MenuKind = 'default'): ReactElement => (
    <Route key={path} path={path}>
      <AdminArea menu={menu}>{page}</AdminArea>
    </Route>
  )

  return (
    <Switch>
      <Route path='/login'>
        <GuestOnly>
          <LoginPage />
        </GuestOnly>
      </Route>
      {admin('/', <CompaniesPage />)}
      {admin('/home', <CompaniesPage />)}
      {admin('/tools', <ToolsPage />)}
      <Route path='/documentation'>
        <RequireSession>
          {() => (
            <Suspense fallback={null}>
              <SwaggerPage />
            </Suspense>
          )}
        </RequireSession>
      </Route>
      <Route path='/logs'>
        <RequireSession>
          {() => (
            <Suspense fallback={null}>
              <LogViewerPage />
            </Suspense>
          )}
        </RequireSession>
      </Route>
      {admin('/configuration_admin', <RegistrationPage />)}
      {admin('/configuration', <CompanyRecordsPage />)}
      {admin('/tax', <TaxesPage />)}
      {admin('/documents', <DocumentRecordsPage />)}
      {admin('/company/:nit', <CompanyDocumentsPage />, 'company')}
      {admin('/company/:nit/events', <CompanyEventsPage />, 'company')}
      {admin('/companies/:companyId/configuration/email', <EmailSettingsPage />)}
      {admin('/companies/:nit/configuration/resolutions', <ResolutionsPage />)}
      {admin('/companies/:nit/configuration/resolutions/create', <ResolutionsPage prefilled />)}
      {admin('/companies/:nit/production', <ProductionPage />)}
      <Route path='/companies/:nit/production/tabs/:family?'>
        {params => (
          <AdminArea menu='default'>
            <ProductionPage
              family={(params.family ?? 'invoice') as 'invoice' | 'support' | 'event'}
            />
          </AdminArea>
        )}
      </Route>
      <Route path='/companies/:nit/production/:family'>
        {params => (
          <AdminArea menu='default'>
            <EnablementPage family={params.family as 'invoice' | 'support' | 'event'} />
          </AdminArea>
        )}
      </Route>
      {portal('/ownerapilogin', <OwnerLoginPage />)}
      {portal('/okownerlogin', <OwnerDocumentsPage />)}
      {portal('/okownersearch', <OwnerDocumentsPage />)}
      {portal('/owner-password', <OwnerPasswordPage />)}
      {portal('/sellerlogin/:nit', <SellerLoginPage />)}
      {portal('/oksellerlogin/:nit', <SellerDocumentsPage />)}
      {portal('/oksellerssearch/:nit', <SellerDocumentsPage />)}
      {portal('/oksellersdocumentsreception/:nit', <SellerReceptionPage />)}
      {portal('/oksellersradianevents/:nit', <SellerEventsPage />)}
      {portal('/oksellersradiansearch/:nit', <SellerEventsPage />)}
      {portal('/seller-password/:nit', <SellerPasswordPage />)}
      {portal('/retrieve-password-seller/:owner', <PasswordRecoveryPage party='seller' />)}
      {portal(
        '/accept-retrieve-password-seller/:owner/:hash',
        <PasswordRecoveryPage party='seller' />
      )}
      {portal('/customerlogin/:nit/:customer', <CustomerLoginPage />)}
      {portal('/okcustomerlogin/:nit/:customer', <CustomerDocumentsPage />)}
      {portal('/customer-password/:nit/:customer', <CustomerPasswordPage />)}
      {portal('/retrieve-password/:owner', <PasswordRecoveryPage party='customer' />)}
      {portal('/accept-retrieve-password/:owner/:hash', <PasswordRecoveryPage party='customer' />)}
      {portal('/accept-reject-document/:nit/:customer/:prefix/:number/:date', <AcceptRejectPage />)}
      <Route>
        <NotFoundPage />
      </Route>
    </Switch>
  )
}
