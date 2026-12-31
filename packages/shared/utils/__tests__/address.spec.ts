import { handleAddressResponseDisplay } from '../address'

describe('handleAddressResponseDisplay', () => {
  it('shows an address with nothing filled in as blank', () => {
    expect(handleAddressResponseDisplay([])).toEqual([''])
  })

  it.each(['   ', undefined])(
    'leaves no extra comma for a blank part (%p)',
    (blank) => {
      expect(
        handleAddressResponseDisplay([
          '1',
          blank,
          'BUKIT BATOK STREET',
          '',
          '',
          '123456',
        ] as string[]),
      ).toEqual(['1, BUKIT BATOK STREET, SINGAPORE 123456'])
    },
  )
})
