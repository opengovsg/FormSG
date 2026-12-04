import { msSG as fields } from './fields'
import { msSG as table } from './table'

export const msSG = {
  components: {
    formFields: {
      verifiedMyinfoExplanation:
        'Medan ini tidak boleh diedit kerana telah disahkan oleh agensi pemerintah.',
    },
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
    },
  },
}
