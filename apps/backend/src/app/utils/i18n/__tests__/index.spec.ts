import { Joi } from 'celebrate'

import { attachErrorI18n, getCelebrateErrorI18n } from '..'

describe('i18n', () => {
  it('reads i18n metadata attached directly to a Joi validation error', () => {
    const schema = attachErrorI18n(
      Joi.string().uri().message('Please enter a valid URI'),
      'features.adminForm.backendErrors.endPage.invalidUrl',
    )
    const detail = schema.validate('not-a-url').error?.details[0]

    expect(detail && getCelebrateErrorI18n(detail)).toEqual({
      messageKey: 'features.adminForm.backendErrors.endPage.invalidUrl',
    })
  })

  it('passes through plain Errors from child schemas without throwing', () => {
    const schema = attachErrorI18n(
      Joi.object({ child: Joi.string().error(new Error('static error')) }),
      'features.adminForm.backendErrors.endPage.invalidUrl',
    )

    expect(schema.validate({ child: 1 }).error?.message).toBe('static error')
  })
})
