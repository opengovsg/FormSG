import { useLayoutEffect } from 'react'
import {
  autoUpdate,
  offset,
  ReferenceElement,
  shift,
  size,
  useFloating,
} from '@floating-ui/react'

const PANEL_GAP_PX = 4

const rowAndMenuRects = (row: ReferenceElement) => {
  const menu = row instanceof Element ? row.parentElement : null
  return menu
    ? { row: row.getBoundingClientRect(), menu: menu.getBoundingClientRect() }
    : null
}

export const useDropdownSidePanel = (
  isOpen: boolean,
  width: 'parent' | 'content' = 'parent',
) => {
  const { refs, floatingStyles, update } = useFloating({
    placement: 'right-start',
    strategy: 'absolute',
    middleware: [
      offset(({ elements }) => {
        const rects = rowAndMenuRects(elements.reference)
        return (rects ? rects.menu.right - rects.row.right : 0) + PANEL_GAP_PX
      }),
      size({
        apply({ elements, availableWidth }) {
          if (width === 'content') {
            elements.floating.style.maxWidth = `${Math.max(0, availableWidth)}px`
            return
          }
          const rects = rowAndMenuRects(elements.reference)
          if (!rects) return
          elements.floating.style.width = `${rects.menu.width - PANEL_GAP_PX}px`
        },
      }),
      shift({ padding: 8 }),
    ],
  })

  useLayoutEffect(() => {
    if (isOpen && refs.reference.current && refs.floating.current) {
      return autoUpdate(refs.reference.current, refs.floating.current, update)
    }
  }, [isOpen, refs.floating, refs.reference, update])

  return { refs, floatingStyles }
}
