import { Share } from '.'

export const enSG: Share = {
  modal: {
    header: 'Share form',
  },
  tabs: {
    link: 'Link',
    template: 'Template',
    embed: 'Embed',
  },
  formLink: {
    label: 'Form link',
    copyAriaLabel: 'Copy respondent form link',
    openAriaLabel: 'Open link in new tab',
  },
  template: {
    closed: 'This form must be open to share it as a template.',
    label: 'Share template',
    copyAriaLabel: 'Copy link to use this form as a template',
  },
  embed: {
    closed:
      'You can embed this form now. It will accept responses once it is open.',
    label: 'Embed HTML',
    copyAriaLabel: 'Copy HTML code for embedding this form',
    fallbackText:
      'If the form below is not loaded, you can also fill it in at <a href="{link}">here</a>.',
    poweredBy: 'Powered by <a href="{origin}" style="color: #999">Form</a>',
  },
  goLink: {
    label: 'Go link',
    description:
      'Create an official short link and share it over the Internet.',
    claim: 'Claim',
    claimAriaLabel: 'Claim Go link',
    copyAriaLabel: 'Copy respondent form link',
    success: {
      text: 'You have successfully claimed this link. This link will appear in your <goAccountLink>Go account</goAccountLink>',
    },
    errors: {
      validation:
        'Short links should only consist of lowercase letters, numbers and hyphens.',
      alreadyExists: 'Short link is already in use.',
      unexpected:
        'Something went wrong. Try refreshing this page. If this issue persists, contact support@form.gov.sg.',
    },
  },
}
