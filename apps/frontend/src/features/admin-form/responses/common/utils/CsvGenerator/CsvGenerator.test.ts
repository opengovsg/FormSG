import FileSaver from 'file-saver'

import { CsvGenerator } from './CsvGenerator'

vi.mock('file-saver')

describe('CsvGenerator', () => {
  it('downloads a UTF-8 CSV with metadata, headers and escaped answers in order', async () => {
    const csv = new CsvGenerator(3, 2)
    csv.addLine(['Yes, please', 5])
    csv.addLine(['No', 1])
    csv.setHeader(['Comment', 'Rating'])
    csv.addMetaData([
      ['Count', 2],
      ['Source', 'Form'],
    ])

    csv.triggerFileDownload('feedback.csv')

    expect(csv.length()).toBe(2)
    expect(FileSaver.saveAs).toHaveBeenCalledWith(
      expect.any(Blob),
      'feedback.csv',
    )
    const [file] = vi.mocked(FileSaver.saveAs).mock.calls[0]
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file as Blob)
    })
    expect((file as Blob).type).toBe('text/csv;charset=utf-8')
    expect(new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes)).toBe(
      '\uFEFFCount,2\r\nSource,Form\r\nComment,Rating\r\n"Yes, please",5\r\nNo,1\r\n',
    )
  })

  it('counts only added rows when no headers or metadata are supplied', () => {
    const csv = new CsvGenerator()
    expect(csv.length()).toBe(0)
    csv.addLine([1, 2])
    expect(csv.length()).toBe(1)
  })
})
