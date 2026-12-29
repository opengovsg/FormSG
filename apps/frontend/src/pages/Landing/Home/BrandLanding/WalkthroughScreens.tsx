import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ScreenFrame } from '~features/brand/illustrations'

import { type Claim, staffClaim } from './staffClaim'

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

const responses: Claim[] = [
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
  type Field = (typeof fields)[number][0]
  const [field, setField] = useState<Field>('email')
  const [dragging, setDragging] = useState<Field>()
  return (
    <ScreenFrame role="group" aria-label={t('build.description')}>
      <div className="v6b-screen-title">{t('staffClaim')}</div>
      <div className="v6b-builder">
        <div className="v6b-palette">
          <b>{t('build.fields')}</b>
          {fields.map(([name, path]) => (
            <button
              key={name}
              type="button"
              data-selected={name === field}
              aria-pressed={name === field}
              onClick={() => setField(name)}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', name)
                setDragging(name)
              }}
              onDragEnd={() => setDragging(undefined)}
            >
              <svg viewBox="0 0 24 24">
                <path d={path} />
              </svg>
              <span>{t(`build.${name}`)}</span>
            </button>
          ))}
        </div>
        <div
          className="v6b-sheet"
          data-dragging={!!dragging}
          onDragOver={(event) => {
            if (dragging) event.preventDefault()
          }}
          onDrop={(event) => {
            if (dragging) {
              event.preventDefault()
              setField(dragging)
              setDragging(undefined)
            }
          }}
        >
          <div>{t('staffClaim')}</div>
          <div className="v6b-field">{t('name')}</div>
          <div className="v6b-field" data-selected="true" aria-live="polite">
            <span key={field}>{t(`build.${field}`)}</span>
          </div>
          <div className="v6b-field">{t('build.claimAmount')}</div>
        </div>
      </div>
    </ScreenFrame>
  )
}

export const ResponseScreen = ({
  claim,
  onSelect,
}: {
  claim: Claim
  onSelect: (claim: Claim) => void
}) => {
  const { t } = useWalkthroughCopy()
  return (
    <ScreenFrame
      role="group"
      aria-label={t('collect.description', { ...claim })}
    >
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
          {responses.map((response) => {
            const { id, name, amount } = response
            return (
              <tr key={id} data-selected={id === claim.id}>
                <td>
                  <button
                    type="button"
                    aria-pressed={id === claim.id}
                    aria-label={t('collect.choose', { id, name })}
                    onClick={() => onSelect(response)}
                  >
                    {id}
                  </button>
                </td>
                <td>{name}</td>
                <td>{amount}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </ScreenFrame>
  )
}

export const ApprovalScreen = ({ claim }: { claim: Claim }) => {
  const { t } = useWalkthroughCopy()
  const firstName = claim.name.split(' ')[0]
  const stages = [
    [
      t('approve.submitted'),
      t('approve.submission', { firstName, amount: claim.amount }),
    ],
    [t('approve.approved'), t('approve.approval', { firstName })],
    [t('approve.notified'), t('approve.notification')],
  ]
  const [stage, setStage] = useState(stages.length - 1)
  return (
    <ScreenFrame
      role="group"
      aria-label={t('approve.description', { id: claim.id })}
    >
      <div className="v6b-screen-title">
        {t('staffClaim')} {claim.id}
      </div>
      <ol className="v6b-approval-list">
        {stages.map(([label, detail], i) => (
          <li key={label} data-pending={i > stage} data-connected={i < stage}>
            <button
              type="button"
              aria-pressed={i === stage}
              onClick={() => setStage(i)}
            >
              <b>{label}</b>
              {detail}
            </button>
          </li>
        ))}
      </ol>
    </ScreenFrame>
  )
}
