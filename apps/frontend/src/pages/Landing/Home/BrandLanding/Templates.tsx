import './templates.css'

import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { BiRightArrowAlt } from 'react-icons/bi'
import { Link as ReactLink } from 'react-router'

import { env } from '~/env'
import type { TemplateExample } from '~/i18n/locales/features/brand-landing'

import { USE_TEMPLATE_REDIRECT_SUBROUTE } from '~constants/routes'
import Button from '~components/Button'

import { Block } from '~features/brand/illustrations/Block'
import { ScreenFrame } from '~features/brand/illustrations/ScreenFrame'

import { BrandSection } from './BrandSection'
import { type TemplateIds, verifiedTemplateIds } from './templateIds'

const examples = [
  { id: 'leave', icon: 'calendar', shape: 'circle', colour: 'mint' },
  { id: 'particulars', icon: 'card', shape: 'arch', colour: 'pastelBlue' },
  { id: 'feedback', icon: 'pencil', shape: 'rightArch', colour: 'peach' },
] as const

type Example = (typeof examples)[number]

const ExampleFields = ({ fields }: { fields: TemplateExample['fields'] }) => (
  <ScreenFrame data-magnet-protect="" as="dl" className="v6b-template-fields">
    {fields.map(({ label, value }, index) => (
      <Fragment key={index}>
        <dt>
          {index + 1}. {label}
        </dt>
        <dd>{value}</dd>
      </Fragment>
    ))}
  </ScreenFrame>
)

const TemplateCard = ({
  id,
  formId,
  ...illustration
}: Example & { formId?: string }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.templates',
  })
  const { title, description, fields } = t(id, { returnObjects: true })
  return (
    <article className="v6b-template">
      <div className="v6b-template-heading">
        <Block
          magnet={'template-' + id}
          magnetLabel={title}
          {...illustration}
          size="56px"
        />
        <h3 data-display="template">{title}</h3>
      </div>
      <ExampleFields fields={fields} />
      <p>{description}</p>
      {formId && (
        <Button
          as={ReactLink}
          to={`/${formId}/${USE_TEMPLATE_REDIRECT_SUBROUTE}`}
          variant="outline"
          mt="auto"
          maxW="100%"
          whiteSpace="normal"
          h="auto"
          rightIcon={<BiRightArrowAlt aria-hidden="true" />}
          aria-label={t('viewLabel', { title })}
        >
          {t('view')}
        </Button>
      )}
    </article>
  )
}

export const Templates = ({
  ids = verifiedTemplateIds[env.appUrl] ?? {},
}: {
  ids?: TemplateIds
}) => {
  const ready = examples.every(({ id }) => Boolean(ids[id]))
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.templates',
  })
  return (
    <BrandSection
      mobilePadding="40px 20px 48px"
      className="v6b-templates"
      aria-labelledby="v6b-templates-title"
    >
      <h2 id="v6b-templates-title" data-display="section">
        {t('title')}
      </h2>
      <p>{t(ready ? 'subtitle' : 'examples')}</p>
      <div className="v6b-template-grid">
        {examples.map((example) => (
          <TemplateCard
            formId={ids[example.id]}
            key={example.id}
            {...example}
          />
        ))}
      </div>
    </BrandSection>
  )
}
