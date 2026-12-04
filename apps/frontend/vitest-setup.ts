/// <reference types="vitest/globals" />

import '@testing-library/jest-dom/vitest'

import { setProjectAnnotations } from '@storybook/react-vite'

// Storybook's preview file location
import * as globalStorybookConfig from './.storybook/preview'

setProjectAnnotations(globalStorybookConfig)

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
