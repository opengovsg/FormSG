import { QueryClient, QueryClientProvider } from 'react-query'
import { ChakraProvider } from '@chakra-ui/react'
import { renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import saveAs from 'file-saver'

import { theme } from '~theme/index'

import { useAdminForm } from '~features/admin-form/common/queries'
import { useIsOneZipDownload } from '~features/admin-form/responses/hooks'
import { useEnv } from '~features/env/queries'
import { TurnstileChallengeProvider } from '~features/turnstile/TurnstileChallengeProvider'
import { useUser } from '~features/user/queries'

import { makeWorkerApiAndCleanup } from '../../common/utils/decryptionWorker'

import { makeZipWorkerApiAndCleanup } from './utils/zipWorker'
import { CleanableDecryptionWorkerApi } from './types'
import useDecryptionWorkers from './useDecryptionWorkers'

vi.mock('file-saver', () => ({ default: vi.fn() }))
vi.mock('@growthbook/growthbook-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useFeatureIsOn: () => false,
}))
vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: vi.fn(),
}))
vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsOneZipDownload: vi.fn(),
}))
vi.mock('~features/env/queries', () => ({ useEnv: vi.fn() }))
vi.mock('~features/user/queries', () => ({ useUser: vi.fn() }))
vi.mock('./utils/zipStaging', () => ({ clearStagedZips: vi.fn() }))
vi.mock('./utils/zipWorker', () => ({ makeZipWorkerApiAndCleanup: vi.fn() }))
vi.mock('../../common/utils/decryptionWorker', () => ({
  killWorkers: vi.fn(),
  makeWorkerApiAndCleanup: vi.fn(),
}))
vi.mock('@marsidev/react-turnstile', () => ({
  Turnstile: ({ onSuccess }: { onSuccess: (token: string) => void }) => (
    <button onClick={() => onSuccess('token')}>Pass</button>
  ),
}))

const mockFetch = vi.fn<typeof fetch>()

const startZipDownload = () => {
  const { result } = renderHook(
    () =>
      useDecryptionWorkers({
        onDecryptionProgress: vi.fn(),
        onPdfGenerationProgress: vi.fn(),
        mutateProps: {},
      }),
    {
      wrapper: ({ children }) => (
        // @ts-expect-error missing FC type in old version
        <QueryClientProvider client={new QueryClient()}>
          <ChakraProvider theme={theme}>
            <TurnstileChallengeProvider>{children}</TurnstileChallengeProvider>
          </ChakraProvider>
        </QueryClientProvider>
      ),
    },
  )
  const outcome = result.current.handleBulkDownloadMutation.mutateAsync({
    responsesCount: 3,
    downloadAttachments: true,
    isDownloadCsv: true,
    isDownloadPdf: false,
    secretKey: 'mock-secret-key',
  })
  return outcome
}

describe('useDecryptionWorkers', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    mockFetch.mockReset()
    mockFetch.mockResolvedValueOnce(
      new Response('<html></html>', {
        status: 403,
        headers: {
          server: 'cloudflare',
          'cf-mitigated': 'challenge',
          'cf-ray': 'mock-ray',
        },
      }),
    )
    vi.mocked(useIsOneZipDownload).mockReturnValue(true)
    vi.mocked(useAdminForm).mockReturnValue({
      data: { _id: 'mock-form-id', title: 'Mock form' },
    } as ReturnType<typeof useAdminForm>)
    vi.mocked(useUser).mockReturnValue({} as ReturnType<typeof useUser>)
    vi.mocked(useEnv).mockReturnValue({
      data: { turnstileSiteKey: 'mock-site-key' },
      isLoading: false,
    } as ReturnType<typeof useEnv>)
    vi.mocked(makeWorkerApiAndCleanup).mockReturnValue({
      workerApi: {
        getDecryptedData: async () => ({
          status: {
            isDecryptionSuccessful: false,
            isDownloadAndDecryptSubmissionAttachmentsSuccessful: false,
          },
          materializedCsvRecord: { status: 'ERROR' },
        }),
      },
      cleanup: vi.fn(),
    } as unknown as CleanableDecryptionWorkerApi)
    vi.mocked(makeZipWorkerApiAndCleanup).mockReturnValue({
      workerApi: {
        open: async () => ({ sink: 'memory' }),
        add: async () => undefined,
        finish: async () => ({
          zip: new Blob(),
          bytesWritten: 1,
          fileCount: 3,
        }),
      },
      cleanup: vi.fn(),
      abort: vi.fn(),
    } as unknown as ReturnType<typeof makeZipWorkerApiAndCleanup>)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('finishes a zip download that was challenged once the challenge is passed', async () => {
    mockFetch.mockResolvedValueOnce(
      new Response('{"_id":"1"}\n{"_id":"2"}\n{"_id":"3"}\n'),
    )
    const outcome = startZipDownload()

    await userEvent.click(await screen.findByRole('button', { name: 'Pass' }))

    await expect(outcome).resolves.toMatchObject({ expectedCount: 3 })
    expect(saveAs).toHaveBeenCalledTimes(1)
  })

  it('fails a challenged zip download instead of hanging when the popup is closed', async () => {
    const settled = vi.fn()
    startZipDownload().then(
      () => settled('saved'),
      (error) => settled(error.message),
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Close' }))

    await waitFor(() =>
      expect(settled).toHaveBeenCalledWith(
        expect.stringMatching(/must complete the security verification/),
      ),
    )
  })
})
