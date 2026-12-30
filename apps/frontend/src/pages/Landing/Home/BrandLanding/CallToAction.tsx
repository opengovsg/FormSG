import { useTranslation } from 'react-i18next'
import { Link as ReactLink } from 'react-router'
import { Flex } from '@chakra-ui/react'

import { FORM_GUIDE } from '~constants/links'
import { LOGIN_ROUTE } from '~constants/routes'
import Button from '~components/Button'
import Link from '~components/Link'

import { Block } from '~features/brand/illustrations/Block'

export const CallToAction = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding',
  })
  return (
    <section className="v6b-panel v6b-close">
      <Flex gap="2%" mx="auto" justify="center" mb={7} maxW="16rem">
        <Block magnet="closing-document" icon="document" size="32%" />
        <Block
          magnet="closing-pencil"
          icon="pencil"
          shape="circle"
          colour="mint"
          size="32%"
        />
        <Block magnet="closing-smile" icon="smile" shape="none" size="32%" />
      </Flex>
      <h2 data-display="closing">{t('closing.title')}</h2>
      <Button
        as={ReactLink}
        to={LOGIN_ROUTE}
        my={6}
        bg="white"
        color="primary.600"
        _hover={{ bg: 'primary.100' }}
        _active={{ bg: 'primary.200' }}
      >
        {t('create')}
      </Button>
      <p>
        {t('closing.help')}{' '}
        <Link href={FORM_GUIDE} color="white" _hover={{ color: 'white' }}>
          {t('closing.guide')} <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  )
}
