import { afterEach, beforeEach, vi } from 'vitest'
import { instalarApiFalsa } from './apiFalsa'

beforeEach(() => {
  localStorage.clear()
  instalarApiFalsa()

  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
