import { I18nextProvider, Trans } from 'react-i18next'
import { render, screen } from '@testing-library/react'

import i18n from '~/i18n/i18n'

type LoginCountKey =
  | 'features.user.billing.loginCount'
  | 'features.user.billing.loadingLoginCount'

const renderLoginCount = (
  i18nKey: LoginCountKey,
  values: { count?: number; esrvcId: string },
) =>
  render(
    <I18nextProvider i18n={i18n}>
      <p>
        <Trans
          i18nKey={i18nKey}
          values={values}
          components={{ highlight: <span data-testid="highlight" /> }}
        />
      </p>
    </I18nextProvider>,
  )

describe('billing copy', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en-SG')
  })

  it.each([
    [0, '0 logins for MyEService'],
    [1, '1 login for MyEService'],
    [2, '2 logins for MyEService'],
  ])('shows the login count for %i logins', (count, expected) => {
    const { container } = renderLoginCount('features.user.billing.loginCount', {
      count,
      esrvcId: 'MyEService',
    })

    expect(container).toHaveTextContent(expected)
    // The count and the e-service ID keep their highlight colour
    expect(
      screen.getAllByTestId('highlight').map((el) => el.textContent),
    ).toEqual([String(count), 'MyEService'])
  })

  it('shows the loading message with the e-service ID highlighted', () => {
    const { container } = renderLoginCount(
      'features.user.billing.loadingLoginCount',
      { esrvcId: 'MyEService' },
    )

    expect(container).toHaveTextContent('Loading logins for MyEService...')
    expect(
      screen.getAllByTestId('highlight').map((el) => el.textContent),
    ).toEqual(['MyEService'])
  })
})
