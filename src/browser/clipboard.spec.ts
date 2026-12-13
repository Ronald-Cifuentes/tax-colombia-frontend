import { copyText } from './clipboard'

describe('copyText', () => {
  it('writes to the system clipboard', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    await copyText('token-123')

    expect(writeText).toHaveBeenCalledWith('token-123')
  })

  it('rejects when the browser refuses the clipboard', async () => {
    const refusal = new DOMException('Write permission denied.', 'NotAllowedError')
    Object.assign(navigator, { clipboard: { writeText: jest.fn().mockRejectedValue(refusal) } })

    await expect(copyText('cufe-abc')).rejects.toBe(refusal)
  })

  it('rejects when the page cannot reach the clipboard', async () => {
    Object.assign(navigator, { clipboard: undefined })

    await expect(copyText('cufe-abc')).rejects.toThrow(TypeError)
  })
})
