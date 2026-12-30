import './templates.css'

import { Fragment, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { BiRightArrowAlt } from 'react-icons/bi'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
  usePrefersReducedMotion,
} from '@chakra-ui/react'

import type { templates } from '~/i18n/locales/features/brand-landing/templates'

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

import { Block, ScreenFrame } from '~features/brand/illustrations'

const examples = [
  { id: 'claims', icon: 'dollar', shape: 'circle', colour: '#91E6CE' },
  { id: 'singpass', icon: 'card', shape: 'arch', colour: '#C7D9FF' },
  { id: 'event', icon: 'calendar', shape: 'rightArch', colour: '#FFDCC7' },
] as const

type Example = (typeof examples)[number]

const ExampleFields = ({
  fields,
}: {
  fields: (typeof templates)[Example['id']]['fields']
}) => (
  <ScreenFrame as="dl" className="v6b-template-fields" data-magnet-protect="">
    {fields.map(({ label, value }, index) => (
      <Fragment key={label}>
        <dt>
          {index + 1}. {label}
        </dt>
        <dd>{value}</dd>
      </Fragment>
    ))}
  </ScreenFrame>
)

const TemplateCard = ({ id, ...illustration }: Example) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.templates',
  })
  const { title, description, fields } = t(id, { returnObjects: true })
  const { isOpen, onOpen, onClose } = useDisclosure()
  const trigger = useRef<HTMLButtonElement>(null)
  const isMobile = useIsMobile()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <article className="v6b-template">
      <div className="v6b-template-heading">
        <Block {...illustration} size="56px" magnet={title} />
        <h3 data-display="template">{title}</h3>
      </div>
      <ExampleFields fields={fields} />
      <p>{description}</p>
      <Button
        ref={trigger}
        type="button"
        variant="outline"
        mt="auto"
        maxW="100%"
        whiteSpace="normal"
        h="auto"
        rightIcon={<BiRightArrowAlt aria-hidden="true" />}
        aria-label={t('viewLabel', { title })}
        aria-haspopup="dialog"
        onClick={onOpen}
      >
        {t('view')}
      </Button>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        finalFocusRef={trigger}
        motionPreset={reducedMotion ? 'none' : 'scale'}
        size={isMobile ? 'mobile' : 'md'}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader pr="5rem">{title}</ModalHeader>
          <ModalCloseButton
            aria-label={t('close')}
            boxSize="44px"
            colorScheme="secondary"
          />
          <ModalBody className="v6b-template-dialog" pb="2rem">
            <p>{description}</p>
            <ExampleFields fields={fields} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </article>
  )
}

export const Templates = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.templates',
  })
  return (
    <section className="v6b-templates" aria-labelledby="v6b-templates-title">
      <h2 id="v6b-templates-title" data-display="section">
        {t('title')}
      </h2>
      <p>{t('subtitle')}</p>
      <div className="v6b-template-grid">
        {examples.map((example) => (
          <TemplateCard key={example.id} {...example} />
        ))}
      </div>
    </section>
  )
}
