export function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = (): void => {
      if (reader.error) reject(reader.error)
      else resolve(reader.result as string)
    }
    reader.readAsDataURL(file)
  })
}

export async function readAsBase64(file: Blob): Promise<string> {
  return (await readAsDataUrl(file)).split(',')[1]
}

export function saveFile(blob: Blob, filename: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(link.href)
}
