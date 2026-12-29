import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { theme } from '~theme/index'
import { HttpError } from '~services/ApiService'

import { useEnv } from '~features/env/queries'
import { TurnstileChallengeProvider } from '~features/turnstile/TurnstileChallengeProvider'

import { getEncryptedResponsesStream } from './StorageResponsesService'

vi.mock('~features/env/queries', () => ({ useEnv: vi.fn() }))

vi.mock('@marsidev/react-turnstile', () => ({
  Turnstile: ({ onSuccess }: { onSuccess: (token: string) => void }) => (
    <button onClick={() => onSuccess('token')}>Pass</button>
  ),
}))

const challenge = () =>
  new Response('<html>\n</html>', {
    status: 403,
    headers: {
      server: 'cloudflare',
      'cf-mitigated': 'challenge',
      'cf-ray': 'mock-ray',
    },
  })

const responses = () => new Response('{"_id":"1"}\n{"_id":"2"}\n')

const mockFetch = vi.fn<typeof fetch>()

const download = (abortController?: AbortController) => {
  render(
    <ChakraProvider theme={theme}>
      <TurnstileChallengeProvider>
        <p>App content</p>
      </TurnstileChallengeProvider>
    </ChakraProvider>,
  )
  return getEncryptedResponsesStream(
    'mock-form-id',
    { downloadAttachments: false },
    abortController,
  )
}

const readAll = async (stream: ReadableStream<string>) => {
  const reader = stream.getReader()
  const lines: string[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return lines
    lines.push(value)
  }
}

describe('getEncryptedResponsesStream', () => {
  beforeEach(() => {
    mockFetch.mockReset()
    vi.stubGlobal('fetch', mockFetch)
    vi.mocked(useEnv).mockReturnValue({
      data: { turnstileSiteKey: 'mock-site-key' },
      isLoading: false,
    } as ReturnType<typeof useEnv>)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('streams each response line without a popup when not challenged', async () => {
    mockFetch.mockResolvedValueOnce(responses())

    expect(await readAll(await download())).toEqual([
      '{"_id":"1"}',
      '{"_id":"2"}',
    ])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('downloads again once the challenge is passed', async () => {
    mockFetch
      .mockResolvedValueOnce(challenge())
      .mockResolvedValueOnce(responses())
    const lines = download().then(readAll)

    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))

    expect(await lines).toEqual(['{"_id":"1"}', '{"_id":"2"}'])
  })

  it('rejects when the challenge is closed', async () => {
    mockFetch.mockResolvedValueOnce(challenge())
    const rejection = expect(download()).rejects.toThrow(
      /must complete the security verification/,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Close' }))

    await rejection
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('rejects when the retried download is challenged again', async () => {
    mockFetch.mockImplementation(async () => challenge())
    const rejection = expect(download()).rejects.toThrow(
      /verification was unsuccessful/,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))

    await rejection
    expect(mockFetch).toHaveBeenCalledTimes(2)
  })

  it('stops waiting and does not retry when aborted while the popup is open', async () => {
    mockFetch.mockResolvedValueOnce(challenge())
    const abortController = new AbortController()
    const rejection = expect(download(abortController)).rejects.toMatchObject({
      name: 'AbortError',
    })
    const passButton = await screen.findByRole('button', { name: 'Pass' })

    abortController.abort()

    await rejection
    await userEvent.click(passButton)
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it.each([
    [
      'the server message',
      new Response('{"message":"Form is archived"}', { status: 410 }),
      new HttpError('Form is archived', 410),
    ],
    [
      'the status when the body is not JSON',
      new Response('<html></html>', { status: 502 }),
      new HttpError('Error: 502', 502),
    ],
    [
      'a request to try again when rate limited',
      new Response('<html></html>', {
        status: 429,
        headers: {
          server: 'cloudflare',
          'cf-mitigated': 'challenge',
          'cf-ray': 'mock-ray',
        },
      }),
      new HttpError('Please try again later.', 429),
    ],
  ])('rejects a failed download with %s', async (_, response, error) => {
    mockFetch.mockResolvedValueOnce(response)

    await expect(download()).rejects.toEqual(error)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
