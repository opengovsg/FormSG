import { aws as AwsConfig } from 'src/app/config/config'
import {
  PdfGenerationLambdaFailureError,
  PdfGenerationLambdaInvocationError,
  PdfGenerationLambdaJsonParseError,
} from 'src/app/modules/core/core.errors'
import { generatePdfFromHtml } from 'src/app/utils/convert-html-to-pdf'

jest.mock('../../config/config')
jest.mock('../../modules/datadog/datadog.utils', () => ({
  startStopwatch: jest.fn(() => ({
    stop: jest.fn(() => 0),
  })),
  submitPdfGenerationLatencyMetric: jest.fn(),
  setErrorCode: jest.fn(),
  submitErrorCountMetric: jest.fn(),
}))

describe('generatePdfFromHtml', () => {
  const html = '<html><body>Test</body></html>'
  const invoke = jest.fn()

  beforeEach(() => {
    invoke.mockReset()
    AwsConfig.pdfGeneratorLambda.invoke = invoke
    AwsConfig.pdfGeneratorLambdaFunctionName = 'pdf-generator'
  })

  it('sends HTML to the configured Lambda and decodes the PDF', async () => {
    invoke.mockResolvedValueOnce({
      Payload: JSON.stringify({ statusCode: 200, body: 'JVBERg==' }),
    })

    await expect(generatePdfFromHtml(html)).resolves.toEqual(
      Buffer.from('%PDF'),
    )
    expect(invoke).toHaveBeenCalledWith({
      FunctionName: 'pdf-generator',
      Payload: JSON.stringify({ html }),
    })
  })

  it('rejects with an invocation error when Lambda is unreachable', async () => {
    invoke.mockRejectedValueOnce(new Error('Lambda invocation failed'))
    await expect(generatePdfFromHtml(html)).rejects.toBeInstanceOf(
      PdfGenerationLambdaInvocationError,
    )
  })

  it('rejects with a parse error if Lambda returns no payload', async () => {
    invoke.mockResolvedValueOnce({ Payload: null })
    await expect(generatePdfFromHtml(html)).rejects.toBeInstanceOf(
      PdfGenerationLambdaJsonParseError,
    )
  })

  it('rejects with a generation error when Lambda reports failure', async () => {
    invoke.mockResolvedValueOnce({
      Payload: JSON.stringify({ statusCode: 500 }),
    })
    await expect(generatePdfFromHtml(html)).rejects.toBeInstanceOf(
      PdfGenerationLambdaFailureError,
    )
  })
})
