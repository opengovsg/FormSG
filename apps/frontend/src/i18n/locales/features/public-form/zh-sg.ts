import { zhSG as fields } from './fields'
import { zhSG as table } from './table'

export const zhSG = {
  components: {
    formFields: {
      verifiedMyinfoExplanation: '此字段已由政府机构核实，无法编辑。',
    },
    header: {
      estTime: '预计需要{estTime}分钟完成',
    },
    fields,
    table,
    instructions: {
      title: '说明',
    },
    submitButton: {
      preventSubmission: '已禁用提交',
      submitNow: '立即提交',
    },
  },
}
