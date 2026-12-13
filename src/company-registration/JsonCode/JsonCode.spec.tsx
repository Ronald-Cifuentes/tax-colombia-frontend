import { render } from '@testing-library/react'
import { JsonCode } from './JsonCode'

describe('JsonCode', () => {
  it('colours each JSON token', () => {
    const { container } = render(<JsonCode code={'{"a": 1} // nota'} className='extra' />)
    const pre = container.querySelector('pre') as HTMLPreElement

    expect(pre).toHaveClass('code', 'extra')
    expect(pre).toHaveTextContent('{"a": 1} // nota')
    expect(pre.querySelector('.key')).toHaveTextContent('"a"')
    expect(pre.querySelector('.number')).toHaveTextContent('1')
    expect(pre.querySelector('.comment')).toHaveTextContent('// nota')
  })
})
