export const VIEWPORTS = [
  { name: '1280', width: 1280, height: 720 },
  { name: '375', width: 375, height: 812 },
]

const NIT = '900123456'

const CUSTOMER = '900765432'

export const SCREENS = [
  {
    name: 'login',
    path: '/login',
    session: 'guest',
    masks: { oracle: ['input[name=email]'], port: ['input[name=email]'] },
  },
  { name: 'home', path: '/home', session: 'admin' },
  { name: 'tools', path: '/tools', session: 'admin' },
  {
    name: 'email',
    path: '/companies/1/configuration/email',
    session: 'admin',
    masks: { oracle: ['#mail_from_address'], port: ['#mail_from_address'] },
  },
  { name: 'resolutions', path: `/companies/${NIT}/configuration/resolutions`, session: 'admin' },
  { name: 'production-invoice', path: `/companies/${NIT}/production`, session: 'admin' },
  {
    name: 'production-invoice-enablement',
    path: `/companies/${NIT}/production`,
    session: 'admin',
    clicks: [{ oracle: '#invoice-production-tab', port: '#invoice-production-tab' }],
    masks: {
      oracle: ['#software_id', '#software_pin'],
      port: ['#invoice-software-id', '#invoice-software-pin'],
    },
  },
  {
    name: 'production-invoice-resolutions',
    path: `/companies/${NIT}/production`,
    session: 'admin',
    clicks: [{ oracle: '#invoice-resolutions-tab', port: '#invoice-resolutions-tab' }],
  },
  {
    name: 'production-support',
    path: `/companies/${NIT}/production`,
    session: 'admin',
    clicks: [{ oracle: '#support-tab', port: '#documents-support-tab' }],
  },
  {
    name: 'production-event',
    path: `/companies/${NIT}/production`,
    session: 'admin',
    clicks: [{ oracle: '#event-tab', port: '#documents-event-tab' }],
  },
  { name: 'configuration', path: '/configuration', session: 'admin' },
  { name: 'configuration-admin', path: '/configuration_admin', session: 'admin' },
  { name: 'tax', path: '/tax', session: 'admin' },
  { name: 'documents', path: '/documents', session: 'admin' },
  { name: 'logs', path: '/logs', session: 'admin' },
  { name: 'owner-login', path: '/ownerapilogin', session: 'guest' },
  { name: 'owner-documents', path: '/okownerlogin?password=OWNER_PASSWORD', session: 'guest' },
  { name: 'owner-password', path: '/owner-password', session: 'guest' },
  { name: 'seller-login', path: `/sellerlogin/${NIT}`, session: 'guest' },
  { name: 'seller-password', path: `/seller-password/${NIT}`, session: 'guest' },
  { name: 'seller-radian-events', path: `/oksellersradianevents/${NIT}`, session: 'guest' },
  { name: 'seller-retrieve-password', path: `/retrieve-password-seller/${NIT}`, session: 'guest' },
  { name: 'customer-login', path: `/customerlogin/${NIT}/${CUSTOMER}`, session: 'guest' },
  { name: 'customer-password', path: `/customer-password/${NIT}/${CUSTOMER}`, session: 'guest' },
  { name: 'customer-retrieve-password', path: `/retrieve-password/${CUSTOMER}`, session: 'guest' },
  {
    name: 'accept-reject',
    path: `/accept-reject-document/${NIT}/${CUSTOMER}/SETP/990000001/2026-12-11`,
    session: 'guest',
  },
]

export const BLOCKED_HOSTS = ['manual.facturalatam.com', 'code.tidio.co']
