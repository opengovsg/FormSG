import { PartialDeep } from 'type-fest'

import { Fields } from '.'

export const zhSG: PartialDeep<Fields> = {
  yesNo: {
    yes: '是',
    no: '否',
  },
  option: {
    others: '其他',
  },
  dropdown: {
    placeholder: '请选择一个选项',
    nothingFound: '没有匹配结果',
  },
  attachment: {
    processing: '正在处理文件…',
    attachmentSizeCounter:
      '文件大小：{usedSize, number, ::@##}/{readableMaxSize}',
    maxAttachmentSize:
      '文件总大小：{usedSize, number, ::@##}/{readableMaxSize}\n已附文件：{fileCount}/{maxFiles}',
  },
  email: {
    validation: {
      domainDisallowed: '输入的电子邮箱不在允许域名之列',
    },
  },
  verification: {
    button: {
      label: {
        verify: '验证',
        verified: '已验证',
      },
    },
    modal: {
      email: {
        title: '验证您的电子邮箱',
        description: '已通过电邮发送验证码，30分钟内有效。',
      },
      mobile: {
        title: '验证您的手机号码',
        description: '已通过短信发送验证码，30分钟内有效。',
      },
    },
  },
}
