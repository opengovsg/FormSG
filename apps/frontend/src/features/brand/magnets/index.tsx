import './magnets.css'

import { PropsWithChildren, useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Stack,
  VisuallyHidden,
} from '@chakra-ui/react'

import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

import { Side, sides } from './placement'
import { useMagneticBlocks } from './useMagneticBlocks'

export const MagneticArea = ({ children }: PropsWithChildren) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandMagnets',
  })

  const trigger = useRef<HTMLButtonElement>(null)
  const [names, setNames] = useState<string[]>([])
  const [source, setSource] = useState('')
  const [target, setTarget] = useState('')
  const [side, setSide] = useState<Side>('above')

  const [error, setError] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const open = useCallback((options: string[], name?: string) => {
    if (options.length < 2) return
    setNames(options)
    setSource(name ?? options[0])
    setTarget(name && name !== options[0] ? options[0] : options[1])
    setError(false)

    setAnnouncement('')
  }, [])
  const { root, controller, displaced } = useMagneticBlocks(open)
  const label = (name: string) =>
    controller.current?.label(name) ??
    t(`names.${name}` as const, { defaultValue: name })
  const close = () => setNames([])
  const arrange = () => {
    if (!controller.current?.arrange({ source, target, side })) {
      setError(true)
      return
    }
    setAnnouncement(
      t('moved', {
        source: label(source),
        position: t(`sides.${side}`),
        target: label(target),
      }),
    )
    close()
  }
  const reset = () => {
    controller.current?.reset()
    setAnnouncement(t('restored'))
    close()
  }
  return (
    <div
      ref={root}
      data-magnetic-area=""
      style={{
        position: 'relative',
        width: '100%',
      }}
    >
      <Button
        ref={trigger}
        type="button"
        variant="solid"
        fontSize="0.875rem"
        px={2}
        aria-haspopup="dialog"
        className="brand-arrange"
        onClick={() => open(controller.current?.names() ?? [])}
      >
        {t('arrange')}
      </Button>
      {children}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <Modal
        isOpen={names.length > 0}
        onClose={close}
        finalFocusRef={trigger}
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent mx={3}>
          <ModalHeader>{t('arrange')}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4} onChange={() => setError(false)}>
              <Box as="label">
                {t('source')}
                <Select
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value)
                    if (e.target.value === target) setTarget(source)
                  }}
                >
                  {names.map((name) => (
                    <option key={name} value={name}>
                      {label(name)}
                    </option>
                  ))}
                </Select>
              </Box>
              <Box as="label">
                {t('position')}
                <Select
                  value={side}
                  onChange={(e) => setSide(e.target.value as Side)}
                >
                  {sides.map((value) => (
                    <option key={value} value={value}>
                      {t(`sides.${value}`)}
                    </option>
                  ))}
                </Select>
              </Box>
              <Box as="label">
                {t('target')}
                <Select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                >
                  {names
                    .filter((name) => name !== source)
                    .map((name) => (
                      <option key={name} value={name}>
                        {label(name)}
                      </option>
                    ))}
                </Select>
              </Box>
              {error && (
                <Box role="alert" color="danger.700">
                  {t('occupied')}
                </Box>
              )}
            </Stack>
          </ModalBody>
          <ModalFooter flexWrap="wrap" gap={2}>
            {controller.current?.isPlaced(source) && (
              <Button
                type="button"
                variant="clear"
                onClick={() => {
                  if (!controller.current?.home(source)) {
                    setError(true)
                    return
                  }
                  setAnnouncement(t('returned', { source: label(source) }))
                  close()
                }}
              >
                {t('home')}
              </Button>
            )}
            {displaced && (
              <Button
                type="button"
                variant="clear"
                fontSize="0.875rem"
                px={2}
                onClick={reset}
              >
                {t('reset')}
              </Button>
            )}
            {controller.current?.hasSlot(source) && (
              <Button
                variant="clear"
                type="button"
                onClick={() => {
                  if (!controller.current?.slot(source)) {
                    setError(true)
                    return
                  }
                  setAnnouncement(t('placed'))
                  close()
                }}
              >
                {t('slot')}
              </Button>
            )}
            <Button type="button" onClick={arrange}>
              {t('move')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  )
}
