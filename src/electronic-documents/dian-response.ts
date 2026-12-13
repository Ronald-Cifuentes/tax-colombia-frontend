interface SendBillResult {
  IsValid?: string
  StatusCode?: string
  ErrorMessage?: { string?: string | string[] }
}

interface DianEnvelope {
  Envelope?: { Body?: { SendBillSyncResponse?: { SendBillSyncResult?: SendBillResult } } }
}

export function sendBillResult(response: unknown): SendBillResult | undefined {
  return (response as DianEnvelope | null)?.Envelope?.Body?.SendBillSyncResponse?.SendBillSyncResult
}

export function isAcceptedByDian(response: unknown): boolean {
  return sendBillResult(response)?.IsValid === 'true'
}

export function dianErrors(response: unknown): string[] {
  const errors = sendBillResult(response)?.ErrorMessage?.string
  if (errors === undefined) return []
  return Array.isArray(errors) ? errors : [errors]
}
