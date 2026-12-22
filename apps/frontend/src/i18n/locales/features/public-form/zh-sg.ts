import { zhSG as fields } from './fields'
import { zhSG as table } from './table'

export const zhSG = {
  components: {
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
      toast: {
        attachmentFailed:
          '有文件无法处理，因此您的表格未提交。请检查附件后重试。',
      },
    },
  },
}
