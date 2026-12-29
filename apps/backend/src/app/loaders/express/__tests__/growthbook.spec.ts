import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants/feature-flags'

import config from 'src/app/config/config'
import { getFrontendRuntimeEnv } from 'src/app/modules/frontend/frontend.service'

import growthbookMiddleware from '../growthbook'

describe('server URL targeting', () => {
  afterEach(() => jest.restoreAllMocks())

  it.each([true, false])(
    'uses only the configured URL (match %s)',
    async (match) => {
      const other = 'https://other.example.org'
      const req = expressHandler.mockRequest({
        query: { appUrl: other },
        others: { headers: { host: 'other.example.org' } },
      })
      jest
        .spyOn(GrowthBook.prototype, 'init')
        .mockResolvedValue({ success: true, source: 'cache' })
      await growthbookMiddleware(req, expressHandler.mockResponse(), jest.fn())
      req.growthbook?.setFeatures({
        [featureFlags.brandRefresh]: {
          defaultValue: false,
          rules: [
            {
              condition: { appUrl: match ? config.app.appUrl : other },
              force: true,
            },
          ],
        },
      })
      expect(getFrontendRuntimeEnv(req.growthbook).brandRefresh).toBe(match)
      req.growthbook?.destroy()
    },
  )
})
