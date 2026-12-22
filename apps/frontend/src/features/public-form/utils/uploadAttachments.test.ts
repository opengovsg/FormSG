import { datadogLogs } from '@datadog/browser-logs'
import type { AxiosResponse } from 'axios'
import { describe, expect, it, vi } from 'vitest'

import {
  getAttachmentPresignedPostData,
  uploadAttachmentToQuarantine,
} from '../PublicFormService'

import { uploadAttachments } from './uploadAttachments'

vi.mock('../PublicFormService')
vi.spyOn(datadogLogs.logger, 'warn').mockImplementation(() => undefined)

describe('uploadAttachments', () => {
  const single = new File(['bb'], 'b.pdf')
  const uploads = new Map([
    ['multi:0', new File(['a'], 'a.pdf')],
    ['single', single],
  ])
  const post = (id: string, key?: string) => {
    const fields: Record<string, string> = key ? { key } : {}
    return { id, presignedPostData: { url: `https://s3/${id}`, fields } }
  }
  const uploaded = (status: number) =>
    vi
      .mocked(uploadAttachmentToQuarantine)
      .mockResolvedValue({ status, statusText: 'Forbidden' } as AxiosResponse)

  it('maps each upload id to the key of its own presigned post', async () => {
    uploaded(204)
    vi.mocked(getAttachmentPresignedPostData).mockResolvedValue([
      post('single', 'key-b'),
      post('multi:0', 'key-a'),
    ])
    const keys = await uploadAttachments('form', uploads)
    expect(getAttachmentPresignedPostData).toHaveBeenCalledWith({
      formId: 'form',
      attachmentSizes: [
        { id: 'multi:0', size: 1 },
        { id: 'single', size: 2 },
      ],
    })
    expect(uploadAttachmentToQuarantine).toHaveBeenCalledWith(
      post('single', 'key-b').presignedPostData,
      single,
    )
    expect(Object.fromEntries(keys)).toEqual({
      'multi:0': 'key-a',
      single: 'key-b',
    })
  })

  it('fails when an upload is not 2xx', async () => {
    uploaded(403)
    vi.mocked(getAttachmentPresignedPostData).mockResolvedValue([
      post('single', 'key-b'),
    ])
    await expect(
      uploadAttachments('form', new Map([['single', single]])),
    ).rejects.toThrow('Your files could not be uploaded. Please try again.')
    expect(datadogLogs.logger.warn).toHaveBeenCalledWith(
      'Attachment upload failed - Forbidden',
    )
  })

  it('fails when a presigned post has no key', async () => {
    uploaded(204)
    vi.mocked(getAttachmentPresignedPostData).mockResolvedValue([
      post('single'),
    ])
    await expect(
      uploadAttachments('form', new Map([['single', single]])),
    ).rejects.toThrow('Your files could not be uploaded. Please try again.')
    expect(datadogLogs.logger.warn).toHaveBeenCalledWith(
      'key is not defined in presigned post data',
    )
  })
})
