import { BasicField } from 'formsg-shared/types'
import { SIGNATURE_CAPTURED_STRING } from 'formsg-shared/utils/signature'

import { generatePdfFromHtml } from '../../../utils/convert-html-to-pdf'
import { generateAutoreplyPdf } from '../mail.utils'

jest.mock('../../../utils/convert-html-to-pdf')

describe('generateAutoreplyPdf', () => {
  const summary = {
    refNo: 'response-id',
    formTitle: 'Test Form',
    submissionDateTime: new Date('2025-01-01T00:00:00.000Z'),
    formUrl: 'https://form.gov.sg/form-id',
  }
  const pdf = Buffer.from('mock pdf')
  const convert = jest.mocked(generatePdfFromHtml)

  beforeEach(() => {
    convert.mockClear().mockResolvedValueOnce(pdf)
  })

  it('returns a submission receipt even when there are no answers', async () => {
    const result = await generateAutoreplyPdf({ ...summary, responsesData: [] })

    expect(result._unsafeUnwrap()).toEqual(pdf)
    // Check each value beside its label, so that swapped values fail.
    const html = convert.mock.calls[0][0].replace(/\s+/g, ' ')
    expect(html).toMatch(/class="form-title"[^>]*> Test Form </)
    expect(html).toMatch(
      /href="https:\/\/form\.gov\.sg\/form-id"> https:\/\/form\.gov\.sg\/form-id </,
    )
    expect(html).toMatch(
      /<strong>Response ID<\/strong> <\/td> <td class="value-cell"> response-id </,
    )
    expect(html).toMatch(
      /<strong>Time Submitted<\/strong> <\/td> <td class="value-cell">Wed, 01 Jan 2025 08:00:00 AM</,
    )
  })

  it('renders signatures as images and table answers as text in the summary PDF', async () => {
    const result = await generateAutoreplyPdf({
      ...summary,
      responsesData: [
        {
          question: 'Applicant signature',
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
    expect(html).toContain('Applicant signature')
    expect(html).toMatch(/<img\b[^>]*src="data:image\/png;base64,AAAA"/)
    expect(html).not.toContain(SIGNATURE_CAPTURED_STRING)
    expect(html).toContain('Table field')
    expect(html).toContain('Table answer')
    expect(html).not.toContain('Raw table data')
  })
})
