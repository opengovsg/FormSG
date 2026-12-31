import { msSG as fields } from './fields'
import { msSG as table } from './table'

export const msSG = {
  components: {
    header: {
      estTime: 'Anggaran masa {estTime} min untuk selesai',
    },
    fields,
    table,
    instructions: {
      title: 'Arahan',
    },
    submitButton: {
      preventSubmission: 'Penyerahan dinyahdayakan',
      submitNow: 'Serah sekarang',
      toast: {
        attachmentFailed:
          'Borang anda tidak diserahkan kerana terdapat fail yang tidak dapat diproses. Semak lampiran anda dan cuba lagi.',
      },
    },
  },
}
