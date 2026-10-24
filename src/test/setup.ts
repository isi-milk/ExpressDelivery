import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()

  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
  vi.useRealTimers()
})
