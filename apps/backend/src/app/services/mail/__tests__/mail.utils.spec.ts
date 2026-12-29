import { BasicField } from 'formsg-shared/types'
import { SIGNATURE_CAPTURED_STRING } from 'formsg-shared/utils/signature'

import { generatePdfFromHtml } from '../../../utils/convert-html-to-pdf'
import { generateAutoreplyPdf } from '../mail.utils'

jest.mock('../../../utils/convert-html-to-pdf')

describe('generateAutoreplyPdf', () => {
  it('renders signatures as images and table answers as text in the summary PDF', async () => {
    const pdf = Buffer.from('mock pdf')
    const convert = jest.mocked(generatePdfFromHtml)
    convert.mockResolvedValueOnce(pdf)

    const result = await generateAutoreplyPdf({
      refNo: 'response-id',
      formTitle: 'Test Form',
      submissionDateTime: new Date('2025-01-01T00:00:00.000Z'),
      formUrl: 'https://form.gov.sg/form-id',
      responsesData: [
        {
          question: 'Signature',
          answer: 'data:image/png;base64,AAAA',
          answerTemplate: [SIGNATURE_CAPTURED_STRING],
          fieldType: BasicField.Signature,
        },
        {
          question: 'Table field',
          answer: 'Raw table data',
          answerTemplate: ['Table answer'],
          fieldType: BasicField.Table,
        },
      ],
    })

    expect(result._unsafeUnwrap()).toEqual(pdf)
    expect(convert).toHaveBeenCalledTimes(1)
    const html = convert.mock.calls[0][0]
    expect(html).toContain('Test Form')
    expect(html).toContain('https://form.gov.sg/form-id')
    expect(html).toContain('response-id')
    expect(html).toContain('Wed, 01 Jan 2025 08:00:00 AM')
    expect(html).toMatch(/<img\b[^>]*src="data:image\/png;base64,AAAA"/)
    expect(html).not.toContain(SIGNATURE_CAPTURED_STRING)
    expect(html).toContain('Table field')
    expect(html).toContain('Table answer')
    expect(html).not.toContain('Raw table data')
  })
})
