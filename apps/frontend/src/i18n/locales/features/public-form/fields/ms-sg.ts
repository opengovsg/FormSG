import { PartialDeep } from 'type-fest'

import { Fields } from '.'

export const msSG: PartialDeep<Fields> = {
  yesNo: {
    yes: 'Ya',
    no: 'Tidak',
  },
  option: {
    others: 'Lain-lain',
  },
  dropdown: {
    placeholder: 'Pilih satu pilihan',
    nothingFound: 'Tiada hasil yang sepadan',
  },
  attachment: {
    processing: 'Sedang memproses fail…',
    attachmentSizeCounter:
      'Saiz fail: {usedSize, number, ::@##}/{readableMaxSize}',
    maxAttachmentSize:
      'Jumlah saiz fail: {usedSize, number, ::@##}/{readableMaxSize}\nBilangan fail: {fileCount}/{maxFiles}',
  },
  email: {
    validation: {
      domainDisallowed:
        'E-mel yang dimasukkan bukan milik domain e-mel yang dibenarkan',
    },
  },
  verification: {
    button: {
      label: {
        verify: 'Sahkan',
        verified: 'Disahkan',
      },
    },
    modal: {
      email: {
        title: 'Sahkan e-mel anda',
        description:
          'E-mel dengan kod pengesahan telah dihantar kepada anda. Kod itu sah selama 30 minit.',
      },
      mobile: {
        title: 'Sahkan nombor telefon bimbit anda',
        description:
          'SMS dengan kod pengesahan telah dihantar kepada anda. Kod itu sah selama 30 minit.',
      },
    },
  },
}
