import { areAttachmentFieldIdsValid, generateUUID } from '../src/util/crypto'
describe('utils', () => {
  describe('areAttachmentFieldIdsValid', () => {
    it('should return true when all the fieldIds are within the filenames', () => {
      // Arrange
      const MOCK_FILENAMES = {
        mock: 'file',
        alsomock: 'file2',
      }
      const MOCK_FIELD_IDS = Object.keys(MOCK_FILENAMES)

      // Act
      const actual = areAttachmentFieldIdsValid(MOCK_FIELD_IDS, MOCK_FILENAMES)

      // Assert
      expect(actual).toBe(true)
    })

    it('should return false when some fieldIds are not within the filenames', () => {
      // Arrange
      const MOCK_FILENAMES = {
        mock: 'file',
        alsomock: 'file2',
      }
      const MOCK_FIELD_IDS = Object.keys(MOCK_FILENAMES).concat('missingField')

      // Act
      const actual = areAttachmentFieldIdsValid(MOCK_FIELD_IDS, MOCK_FILENAMES)

      // Assert
      expect(actual).toBe(false)
    })
  })

  describe('generateUUID', () => {
    it('should return RFC 9562 version 4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        expect(generateUUID()).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
        )
      }
    })

    it('should not repeat across many calls', () => {
      const ids = new Set(Array.from({ length: 10_000 }, generateUUID))
      expect(ids.size).toBe(10_000)
    })
  })
})
