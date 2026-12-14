import { ReactNode, useEffect, useRef, useState } from 'react'
import { Box } from '@chakra-ui/react'

export const LazyMount = ({
  placeholderHeight,
  children,
}: {
  placeholderHeight: string
  children: ReactNode
}): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null)
  const [isMounted, setIsMounted] = useState(
    typeof IntersectionObserver === 'undefined',
  )

  useEffect(() => {
    if (isMounted || !ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setIsMounted(true)
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [isMounted])

  return (
    <Box ref={ref} w="100%" minH={isMounted ? undefined : placeholderHeight}>
      {isMounted ? children : null}
    </Box>
  )
}
