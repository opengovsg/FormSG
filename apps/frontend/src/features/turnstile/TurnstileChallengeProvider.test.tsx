import { useState } from 'react'
import { ChakraProvider } from '@chakra-ui/react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

import { theme } from '~theme/index'
import { ApiService } from '~services/ApiService'

import { useEnv } from '~features/env/queries'

import { TurnstileChallengeProvider } from './TurnstileChallengeProvider'
import TurnstileChallengeService from './TurnstileChallengeService'

vi.mock('~features/env/queries', () => ({ useEnv: vi.fn() }))

vi.mock('@marsidev/react-turnstile', () => ({
  Turnstile: ({
    onSuccess,
    onError,
    onUnsupported,
  }: {
    onSuccess: (token: string) => void
    onError: () => void
    onUnsupported: () => void
  }) => {
    // Like the real widget, a passed challenge cannot be passed again.
    const [isPassed, setIsPassed] = useState(false)
    if (isPassed) return <p>Passed</p>
    const pass = () => {
      setIsPassed(true)
      onSuccess('token')
    }
    return (
      <>
        <button onClick={pass}>Pass</button>
        <button onClick={onError}>Fail</button>
        <button onClick={onUnsupported}>Unsupported</button>
      </>
    )
  },
}))

const UNSUCCESSFUL = /verification was unsuccessful/
const CLOSED = /must complete the security verification/
const FAILED_TO_LOAD = /verification failed to load/

const mockEnv = (env: { siteKey?: string; isLoading?: boolean }) =>
  vi.mocked(useEnv).mockReturnValue({
    data: env.siteKey ? { turnstileSiteKey: env.siteKey } : undefined,
    isLoading: !!env.isLoading,
    isError: !env.siteKey && !env.isLoading,
  } as unknown as ReturnType<typeof useEnv>)

const originalAdapter = ApiService.defaults.adapter
let sentUrls: (string | undefined)[]
let isChallenged: boolean

const respond = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  sentUrls.push(config.url)
  const response = {
    config,
    data: `data for ${config.url}`,
    headers: {},
    status: 200,
    statusText: '',
  }
  if (!isChallenged) return response
  throw new AxiosError('Forbidden', undefined, config, null, {
    ...response,
    data: '<html></html>',
    status: 403,
    headers: {
      server: 'cloudflare',
      'cf-mitigated': 'challenge',
      'cf-ray': 'mock-ray',
    },
  })
}

const app = () => (
  <ChakraProvider theme={theme}>
    <TurnstileChallengeProvider>
      <p>App content</p>
    </TurnstileChallengeProvider>
  </ChakraProvider>
)

const renderProvider = () => render(app())

const get = (url: string) => {
  const outcome = { settled: 'pending' as unknown }
  ApiService.get(url).then(
    ({ data }) => (outcome.settled = data),
    (error) => (outcome.settled = error.message),
  )
  return outcome
}

const passChallenge = async () => {
  const button = await screen.findByRole('button', { name: 'Pass' })
  isChallenged = false
  await userEvent.click(button)
}

describe('TurnstileChallengeProvider', () => {
  beforeEach(() => {
    sentUrls = []
    isChallenged = true
    ApiService.defaults.adapter = respond
    mockEnv({ siteKey: 'mock-site-key' })
  })

  afterEach(() => {
    ApiService.defaults.adapter = originalAdapter
  })

  it('replays every request challenged at the same moment after one popup', async () => {
    renderProvider()
    const first = get('/first')
    const second = get('/second')
    const third = get('/third')

    await passChallenge()

    await waitFor(() =>
      expect([first, second, third].map(({ settled }) => settled)).toEqual([
        'data for /first',
        'data for /second',
        'data for /third',
      ]),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('replays a request challenged while the popup is already open', async () => {
    renderProvider()
    const first = get('/first')
    await screen.findByRole('dialog')
    const second = get('/second')
    await waitFor(() => expect(sentUrls).toEqual(['/first', '/second']))

    await passChallenge()

    await waitFor(() => expect(first.settled).toBe('data for /first'))
    await waitFor(() => expect(second.settled).toBe('data for /second'))
  })

  it.each([
    ['fails', 'Fail', UNSUCCESSFUL],
    ['is closed', 'Close', CLOSED],
    ['cannot run', 'Unsupported', FAILED_TO_LOAD],
  ])(
    'rejects every waiting request when the challenge %s',
    async (_, buttonName, message) => {
      renderProvider()
      const first = get('/first')
      const second = get('/second')

      await userEvent.click(
        await screen.findByRole('button', { name: buttonName }),
      )

      await waitFor(() => expect(first.settled).toMatch(message))
      await waitFor(() => expect(second.settled).toMatch(message))
      expect(sentUrls).toEqual(['/first', '/second'])
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    },
  )

  it('opens a new popup for a challenge after an earlier one finished', async () => {
    renderProvider()
    get('/first')
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )

    const later = get('/later')
    await passChallenge()

    await waitFor(() => expect(later.settled).toBe('data for /later'))
  })

  it('shows a fresh challenge for a request challenged just as the popup closes', async () => {
    renderProvider()
    const onLaterSuccess = vi.fn()
    const handlers = {
      onError: vi.fn(),
      onClose: vi.fn(),
      onLoadingError: vi.fn(),
    }
    act(() => {
      TurnstileChallengeService.issueChallenge({
        ...handlers,
        onSuccess: () => {
          TurnstileChallengeService.issueChallenge({
            ...handlers,
            onSuccess: onLaterSuccess,
          })
        },
      })
    })

    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))
    expect(onLaterSuccess).not.toHaveBeenCalled()
    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))

    expect(onLaterSuccess).toHaveBeenCalledTimes(1)
  })

  it('rejects a replayed request that is challenged again instead of looping', async () => {
    renderProvider()
    const first = get('/first')
    // The challenge is passed, but the server keeps challenging.
    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))

    await waitFor(() => expect(first.settled).toMatch(UNSUCCESSFUL))
    expect(sentUrls).toEqual(['/first', '/first'])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('rejects waiting requests and keeps the app when the site key fails to load', async () => {
    mockEnv({ isLoading: true })
    const { rerender } = renderProvider()
    const first = get('/first')
    const second = get('/second')
    await screen.findByRole('dialog')

    mockEnv({})
    rerender(app())

    await waitFor(() => expect(first.settled).toMatch(FAILED_TO_LOAD))
    await waitFor(() => expect(second.settled).toMatch(FAILED_TO_LOAD))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('App content')).toBeInTheDocument()

    const later = get('/later')
    await waitFor(() => expect(later.settled).toMatch(FAILED_TO_LOAD))
  })
})
