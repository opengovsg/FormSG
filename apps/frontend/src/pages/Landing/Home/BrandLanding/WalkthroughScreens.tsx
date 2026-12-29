import { useTranslation } from 'react-i18next'

import { ScreenFrame } from '~features/brand/illustrations'

import { staffClaim } from './staffClaim'

const fields = [
  ['shortText', 'M5 7V5h14v2M12 5v14M9 19h6'],
  ['longText', 'M4 6h16M4 12h16M4 18h10'],
  ['email', 'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM4 7l8 6 8-6'],
  ['number', 'M10 4 7 20M17 4l-3 16M4 9h16M3 15h16'],
  [
    'date',
    'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18',
  ],
  [
    'attachment',
    'm20 11-8 8a6 6 0 0 1-8-9l8-7a4 4 0 0 1 6 6l-8 8a2 2 0 0 1-3-3l8-8',
  ],
] as const

const responses = [
  { id: '#213', name: 'Alex Tan', amount: '$18.00' },
  staffClaim,
  { id: '#211', name: 'Priya Lim', amount: '$46.20' },
  { id: '#210', name: 'Lee Wei', amount: '$24.00' },
]

const useWalkthroughCopy = () =>
  useTranslation('translation', {
    keyPrefix: 'features.brandLanding.walkthrough',
  })

export const BuilderScreen = () => {
  const { t } = useWalkthroughCopy()
  return (
    <ScreenFrame description={t('build.description')}>
      <div className="v6b-screen-title">{t('staffClaim')}</div>
      <div className="v6b-builder">
        <div className="v6b-palette">
          <b>{t('build.fields')}</b>
          {fields.map(([name, path]) => (
            <span key={name} data-selected={name === 'email'}>
              <svg viewBox="0 0 24 24">
                <path d={path} />
              </svg>
              <span>{t(`build.${name}`)}</span>
            </span>
          ))}
        </div>
        <div className="v6b-sheet">
          <div>{t('staffClaim')}</div>
          <div className="v6b-field">{t('name')}</div>
          <div className="v6b-field" data-selected="true">
            {t('build.email')}
          </div>
          <div className="v6b-field">{t('build.claimAmount')}</div>
        </div>
      </div>
    </ScreenFrame>
  )
}

export const ResponseScreen = () => {
  const { t } = useWalkthroughCopy()
  return (
    <ScreenFrame description={t('collect.description', { ...staffClaim })}>
      <div className="v6b-screen-title">{t('staffClaim')}</div>
      <table className="v6b-claim-list">
        <thead>
          <tr>
            <th>{t('collect.response')}</th>
            <th>{t('name')}</th>
            <th>{t('collect.amount')}</th>
          </tr>
        </thead>
        <tbody>
          {responses.map(({ id, name, amount }) => (
            <tr key={id} data-selected={id === staffClaim.id}>
              <td>{id}</td>
              <td>{name}</td>
              <td>{amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScreenFrame>
  )
}

export const ApprovalScreen = () => {
  const { t } = useWalkthroughCopy()
  const firstName = staffClaim.name.split(' ')[0]
  return (
    <ScreenFrame
      description={t('approve.description', { ...staffClaim, firstName })}
    >
      <div className="v6b-screen-title">
        {t('staffClaim')} {staffClaim.id}
      </div>
      <ol className="v6b-approval-list">
        <li>
          <b>{t('approve.submitted')}</b>
          {t('approve.submission', { firstName, amount: staffClaim.amount })}
        </li>
        <li>
          <b>{t('approve.approved')}</b>
          {t('approve.approval', { firstName })}
        </li>
        <li>
          <b>{t('approve.notified')}</b>
          {t('approve.notification')}
        </li>
      </ol>
    </ScreenFrame>
  )
}
