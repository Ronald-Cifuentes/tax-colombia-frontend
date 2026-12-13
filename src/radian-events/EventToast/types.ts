export interface EventToastProps {
  outcome: { success: boolean; message: string } | null
  onDismiss: () => void
}
