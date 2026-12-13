export interface RutUploadProps {
  fileName: string | null
  progress: number
  onSelect: (file: File) => void
  onReset: () => void
}
