import expressHandler from '__tests__/unit/backend/helpers/jest-express'

import { skipForPublicApi } from '../session'

describe('session', () => {
  describe('skipForPublicApi', () => {
    const mockReqWithPath = (path: string) =>
      expressHandler.mockRequest({ others: { path } })

    it.each([
      '/api/public/v1/admin/forms',
      '/API/public/v1/admin/forms',
      '/api/Public/v1/admin/forms/abc/submissions/download',
      '/API/PUBLIC/v1/admin/forms',
    ])('should skip the handler for %s', (path) => {
      // Arrange
      const handler = jest.fn()
      const nextSpy = jest.fn()
      const mockRes = expressHandler.mockResponse()

      // Act
      skipForPublicApi(handler)(mockReqWithPath(path), mockRes, nextSpy)

      // Assert
      expect(handler).not.toHaveBeenCalled()
      expect(nextSpy).toHaveBeenCalledTimes(1)
    })

    it.each(['/api/v3/admin/forms', '/api/v3/public/forms', '/'])(
      'should run the handler for %s',
      (path) => {
        // Arrange
        const handler = jest.fn()
        const nextSpy = jest.fn()
        const mockRes = expressHandler.mockResponse()
        const mockReq = mockReqWithPath(path)

        // Act
        skipForPublicApi(handler)(mockReq, mockRes, nextSpy)

        // Assert
        expect(handler).toHaveBeenCalledWith(mockReq, mockRes, nextSpy)
        expect(nextSpy).not.toHaveBeenCalled()
      },
    )
  })
})
