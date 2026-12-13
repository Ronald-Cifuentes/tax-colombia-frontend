import { createElement, type ReactElement } from 'react'
import { act, screen } from '@testing-library/react'
import { useParams } from 'wouter'
import { currentPath, renderRoute } from './routing'

function Echo(): ReactElement {
  const { nit } = useParams<{ nit: string }>()
  return createElement('p', null, nit)
}

describe('renderRoute', () => {
  it('renders the element under a matching route with its parameters', () => {
    const { location } = renderRoute(createElement(Echo), '/companies/900123456', '/companies/:nit')

    expect(screen.getByText('900123456')).toBeInTheDocument()
    act(() => location.navigate('/companies/1'))
    expect(currentPath(location)).toBe('/companies/1')
  })
})
