import { createElement, type ReactElement } from 'react'
import { render, type RenderResult } from '@testing-library/react'
import { Route, Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'

export type MemoryLocation = ReturnType<typeof memoryLocation>

export interface RoutedRender extends RenderResult {
  location: MemoryLocation
}

export function renderRoute(ui: ReactElement, path: string, pattern: string): RoutedRender {
  const location = memoryLocation({ path, record: true })
  const result = render(
    createElement(Router, {
      hook: location.hook,
      children: createElement(Route, { path: pattern, children: ui }),
    })
  )
  return { ...result, location }
}

export function currentPath(location: MemoryLocation): string {
  return location.history[location.history.length - 1]
}
