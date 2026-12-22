import { isResponsesUrl } from '../tables.config'

const URL_KEY = 'TABLES_RESPONSES_URL'
const ADDRESS = 'https://tables.example.test/api/formsg/responses'

describe('tables.config', () => {
  const loadConfig = (address?: string) => {
    if (address === undefined) delete process.env[URL_KEY]
    else process.env[URL_KEY] = address
    let config: unknown
    jest.isolateModules(() => {
      config = jest.requireActual('../tables.config').tablesConfig
    })
    return config
  }

  afterEach(() => {
    delete process.env[URL_KEY]
  })

  it('should start without an address', () => {
    expect(loadConfig()).toEqual({ responsesUrl: '' })
  })

  it('should read the address', () => {
    expect(loadConfig(ADDRESS)).toEqual({ responsesUrl: ADDRESS })
  })

  it('should not start with an address that is not valid', () => {
    expect(() => loadConfig('tables.example.test')).toThrow(
      'must be a full HTTPS address',
    )
  })

  it.each([
    'http://tables.example.test/responses',
    'ftp://tables.example.test/responses',
    'https://tables.example.test',
    'https://Tables.example.test/responses',
    'https://tables.example.test:443/responses',
    'https://tables.example.test/a/../responses',
    'https://user:password@tables.example.test/responses',
    'https://tables.example.test/responses?key=1',
    'https://tables.example.test/responses#top',
    '/responses',
  ])('should refuse %s', (address) => {
    expect(isResponsesUrl(address, false)).toBe(false)
  })

  it('should allow HTTP only where it is asked for', () => {
    const address = 'http://localhost:5001/responses'

    expect(isResponsesUrl(address, true)).toBe(true)
    expect(isResponsesUrl(address, false)).toBe(false)
  })
})
