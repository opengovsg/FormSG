import './magnets.css'

import {
  createContext,
  PropsWithChildren,
  useContext,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Checkbox,
  Flex,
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

const Magnets = createContext<ReturnType<typeof useMagneticBlocks> | null>(null)

export const MagneticArea = ({
  children,
  mode,
  className,
}: PropsWithChildren<{ mode: 'landing' | 'login'; className?: string }>) => {
  const magnets = useMagneticBlocks(mode)
  return (
    <Magnets.Provider value={magnets}>
      <div
        data-magnetic-area={mode}
        ref={magnets.root}
        className={className}
        style={{
          position: 'relative',
          width: '100%',
          height: mode === 'login' ? '100%' : undefined,
        }}
      >
        {children}
      </div>
    </Magnets.Provider>
  )
}

export function ArrangeBlocks() {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandMagnets',
  })
  const magnets = useContext(Magnets)
  const trigger = useRef<HTMLButtonElement>(null)
  const [names, setNames] = useState<string[]>([])
  const [source, setSource] = useState('')
  const [target, setTarget] = useState('')
  const [side, setSide] = useState<Side>('above')
  const [group, setGroup] = useState(false)
  const [error, setError] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  if (!magnets) return null
  const { controller, displaced } = magnets
  const open = () => {
    const options = controller.current?.names() ?? []
    if (options.length < 2) return
    setNames(options)
    setSource(options[0])
    setTarget(options[1])
    setError(false)
    setGroup(false)
    setAnnouncement('')
  }
  const close = () => setNames([])
  const arrange = () => {
    if (!controller.current?.arrange({ source, target, side }, group)) {
      setError(true)
      return
    }
    setAnnouncement(
      t('moved', { source, position: t(`sides.${side}`), target }),
    )
    close()
  }
  const reset = () => {
    controller.current?.reset()
    setAnnouncement(t('restored'))
    trigger.current?.focus()
  }
  return (
    <Flex wrap="wrap" justify="center" align="center" data-magnet-protect="">
      <Button
        ref={trigger}
        type="button"
        variant="clear"
        fontSize="0.875rem"
        px={2}
        aria-haspopup="dialog"
        onClick={open}
      >
        {t('arrange')}
      </Button>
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
                    <option key={name}>{name}</option>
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
                      <option key={name}>{name}</option>
                    ))}
                </Select>
              </Box>
              {displaced && (
                <Checkbox
                  isChecked={group}
                  onChange={(e) => setGroup(e.target.checked)}
                >
                  {t('group')}
                </Checkbox>
              )}
              {error && (
                <Box role="alert" color="danger.700">
                  {t('occupied')}
                </Box>
              )}
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button type="button" onClick={arrange}>
              {t('move')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Flex>
  )
}
