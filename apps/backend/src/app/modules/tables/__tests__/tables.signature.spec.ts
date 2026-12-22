import { createTablesSignatureHeader } from '../tables.signature'

import example from './examples/signature.json'

describe('createTablesSignatureHeader', () => {
  it('should create the header of the shared example', () => {
    expect(
      createTablesSignatureHeader({
        ...example,
        body: Buffer.from(example.body),
      }),
    ).toBe(example.header)
  })

  it('should cover the body', () => {
    expect(
      createTablesSignatureHeader({
        ...example,
        body: Buffer.from(`${example.body} `),
      }),
    ).not.toBe(example.header)
  })
})
