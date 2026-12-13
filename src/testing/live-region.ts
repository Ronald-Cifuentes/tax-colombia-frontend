import type { MatcherFunction } from '@testing-library/react'

export const politeRegion: MatcherFunction = (_, element) =>
  element?.getAttribute('aria-live') === 'polite'
