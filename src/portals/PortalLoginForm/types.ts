export interface PortalLoginFormProps {
  onSubmit: (password: string) => Promise<void>
  forgotHref?: string
}
