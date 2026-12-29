import { useEffect, useRef, useState } from 'react'
import { BiPause, BiPlay } from 'react-icons/bi'
import { Box, Flex, keyframes, usePrefersReducedMotion } from '@chakra-ui/react'

import IconButton from '~components/IconButton'

import { agencies } from './agencies'

interface AgencyLogoRailProps {
  listLabel: string
  pauseLabel: string
  playLabel: string
}

const scroll = keyframes`
  to { transform: translateX(-50%); }
`

const AgencyLogo = ({ name, src, ratio }: (typeof agencies)[number]) => {
  const [failed, setFailed] = useState(false)
  return (
    <Flex
      as="li"
      flex="none"
      align="center"
      justify="center"
      bg="white"
      borderRadius="16px"
      px="24px"
      minH={{ base: '72px', md: 'clamp(86px, 7vw, 112px)' }}
      w={{ base: ratio * 36 + 48 + 'px', md: ratio * 48 + 48 + 'px' }}
      maxW="100%"
      textAlign="center"
    >
      {failed ? (
        <Box fontSize="xs" overflowWrap="anywhere" mx="-20px">
          {name}
        </Box>
      ) : (
        <Box
          as="img"
          src={src}
          alt={name}
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
          h={{ base: '36px', md: '48px' }}
          w="100%"
          maxW="100%"
          objectFit="contain"
        />
      )}
    </Flex>
  )
}

export const AgencyLogoRail = ({
  listLabel,
  pauseLabel,
  playLabel,
}: AgencyLogoRailProps) => {
  const rail = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    if (!rail.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(rail.current)
    return () => observer.disconnect()
  }, [])
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  const reduced = usePrefersReducedMotion()
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const stopped = paused || hovered || focused || hidden || !visible

  // Hover and focus hold the track only until leave. Explicit play should
  // take effect immediately, even when the pointer stays over the control.
  const toggle = () => {
    setPaused(!paused)
    setHovered(false)
    setFocused(false)
  }

  return (
    <Box
      ref={rail}
      position="relative"
      overflow="hidden"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      sx={{
        '@media (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))':
          {
            '&:not(:hover):not(:focus-within) button': {
              opacity: paused ? 1 : 0,
            },
          },
      }}
    >
      <Flex
        role="group"
        aria-label={listLabel}
        w={reduced ? '100%' : 'max-content'}
        animation={reduced ? undefined : `${scroll} 105s infinite linear`}
        style={{ animationPlayState: stopped ? 'paused' : 'running' }}
      >
        {(reduced ? [false] : [false, true]).map((duplicate) => (
          <Flex
            as="ul"
            key={String(duplicate)}
            aria-hidden={duplicate || undefined}
            m={0}
            p={0}
            pr={reduced ? 0 : '12px'}
            gap="12px"
            listStyleType="none"
            w={reduced ? '100%' : 'auto'}
            justify="center"
            wrap={reduced ? 'wrap' : 'nowrap'}
          >
            {agencies.map((agency) => (
              <AgencyLogo key={agency.name} {...agency} />
            ))}
          </Flex>
        ))}
      </Flex>
      {!reduced && (
        <IconButton
          type="button"
          aria-label={paused ? playLabel : pauseLabel}
          sx={{ svg: { pointerEvents: 'none' } }}
          icon={paused ? <BiPlay /> : <BiPause />}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={toggle}
          position="absolute"
          top="50%"
          right="12px"
          transform="translateY(-50%)"
          variant="outline"
          bg="white"
          borderRadius="full"
          boxSize="44px"
          fontSize="1.5rem"
          boxShadow="sm"
        />
      )}
    </Box>
  )
}
