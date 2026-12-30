import { lazy, ReactNode, Suspense } from 'react'
import { Center } from '@chakra-ui/react'

import { useBrandRefresh } from '../useBrandRefresh'

import Mark from './formsg-mark.svg?react'

const BrandName = () => <>FormSG</>
const Wordmark = lazy<React.ComponentType<React.SVGProps<SVGSVGElement>>>(() =>
  import('./formsg.svg?react').catch(() => ({ default: BrandName })),
)

type BrandLogoProps = {
  variant: 'mark' | 'wordmark'
  width: string
  tone?: 'colour' | 'white' | 'navy'
  'aria-label'?: string
  // Keep original artwork and sizing with the routes that already load them.
  legacy?: ReactNode
}

export const BrandLogo = ({
  variant,
  width,
  tone = 'colour',
  'aria-label': label,
  legacy,
}: BrandLogoProps) => {
  const refreshed = useBrandRefresh()
  if (!refreshed && legacy) return <>{legacy}</>

  const isMark = variant === 'mark'
  const Artwork = isMark ? Mark : Wordmark
  const fill = tone === 'white' ? 'white' : '#344361'
  return (
    <Center
      as="span"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      w={width}
      aspectRatio={isMark ? '1' : '608 / 110'}
      color={tone === 'colour' ? undefined : fill}
      sx={tone === 'colour' ? undefined : { '& svg :is(path,rect)': { fill } }}
    >
      <Suspense fallback={<BrandName />}>
        <Artwork style={{ width: '100%', height: '100%' }} />
      </Suspense>
    </Center>
  )
}
