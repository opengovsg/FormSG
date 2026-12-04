/// <reference types="vitest/globals" />

import '@testing-library/jest-dom/vitest'

// vmThreads runs each file in a fresh VM context, which lacks the Web Streams
// globals Node normally provides. MSW needs them.
const webStreams = process.getBuiltinModule('node:stream/web')
for (const name of [
  'TransformStream',
  'ReadableStream',
  'WritableStream',
  'TextEncoderStream',
  'TextDecoderStream',
] as const) {
  globalThis[name] ??= webStreams[name] as never
}

// Stub the global ResizeObserver
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
  },
)

// Mock matchMedia calls
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})
