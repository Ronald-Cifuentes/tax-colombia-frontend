export interface InvoiceStepProps {
  token: string
  json: string
  onJsonChange: (json: string) => void
  onClose: () => void
}
