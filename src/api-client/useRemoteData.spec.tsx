import { act, render, screen } from '@testing-library/react'
import type { FC } from 'react'
import { useRemoteData } from './useRemoteData'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (error: unknown) => void
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve
    reject = onReject
  })
  return { promise, resolve, reject }
}

const Probe: FC<{ resourceKey: string; load: () => Promise<string> }> = ({ resourceKey, load }) => {
  const { state, reload } = useRemoteData(resourceKey, load)
  const current = state.value
  return (
    <>
      <output>
        {current.status === 'ready' && current.data}
        {current.status === 'failed' && String(current.error)}
        {current.status === 'loading' && 'loading'}
      </output>
      <button onClick={reload}>reload</button>
    </>
  )
}

describe('useRemoteData', () => {
  it('starts loading and then exposes the data', async () => {
    render(<Probe resourceKey='a' load={async () => 'empresas'} />)

    expect(screen.getByRole('status')).toHaveTextContent('loading')
    expect(await screen.findByText('empresas')).toBeInTheDocument()
  })

  it('exposes failures', async () => {
    render(<Probe resourceKey='a' load={() => Promise.reject(new Error('caído'))} />)

    expect(await screen.findByText('Error: caído')).toBeInTheDocument()
  })

  it('loads again on demand', async () => {
    const load = jest.fn().mockResolvedValueOnce('uno').mockResolvedValueOnce('dos')
    render(<Probe resourceKey='a' load={load} />)
    await screen.findByText('uno')

    act(() => screen.getByRole('button').click())

    expect(await screen.findByText('dos')).toBeInTheDocument()
  })

  it('ignores answers that arrive after the resource changed', async () => {
    const first = deferred<string>()
    const { rerender } = render(<Probe resourceKey='a' load={() => first.promise} />)

    rerender(<Probe resourceKey='b' load={async () => 'segunda'} />)
    await screen.findByText('segunda')
    await act(async () => first.resolve('primera'))

    expect(screen.getByRole('status')).toHaveTextContent('segunda')
  })

  it('ignores failures that arrive after the resource changed', async () => {
    const first = deferred<string>()
    const { rerender } = render(<Probe resourceKey='a' load={() => first.promise} />)

    rerender(<Probe resourceKey='b' load={async () => 'segunda'} />)
    await screen.findByText('segunda')
    await act(async () => first.reject(new Error('tarde')))

    expect(screen.getByRole('status')).toHaveTextContent('segunda')
  })
})
