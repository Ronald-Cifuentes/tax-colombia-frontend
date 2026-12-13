import { readAsBase64, readAsDataUrl, saveFile } from './files'

describe('readAsDataUrl', () => {
  it('reads a file as a data URL', async () => {
    const file = new File(['hola'], 'logo.jpg', { type: 'image/jpeg' })

    await expect(readAsDataUrl(file)).resolves.toBe('data:image/jpeg;base64,aG9sYQ==')
  })

  it('rejects when the file cannot be read', async () => {
    const failure = new Error('ilegible')
    const original = FileReader.prototype.readAsDataURL
    FileReader.prototype.readAsDataURL = function (this: FileReader): void {
      Object.defineProperty(this, 'error', { value: failure })
      this.onloadend?.(new ProgressEvent('loadend') as ProgressEvent<FileReader>)
    }

    await expect(readAsDataUrl(new Blob(['x']))).rejects.toBe(failure)

    FileReader.prototype.readAsDataURL = original
  })
})

describe('readAsBase64', () => {
  it('keeps only the base64 payload', async () => {
    await expect(readAsBase64(new File(['hola'], 'c.p12'))).resolves.toBe('aG9sYQ==')
  })
})

describe('saveFile', () => {
  it('downloads a blob under the given name', () => {
    const click = jest.fn()
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(click)
    URL.createObjectURL = jest.fn(() => 'blob:x')
    URL.revokeObjectURL = jest.fn()

    saveFile(new Blob(['<xml/>']), 'FES-SETP1.xml')

    expect(click).toHaveBeenCalledTimes(1)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x')
    expect(document.querySelector('a[download]')).toBeNull()
  })
})
