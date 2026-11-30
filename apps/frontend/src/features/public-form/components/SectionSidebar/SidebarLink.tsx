import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { Language } from 'formsg-shared/types'

import { getValueInSelectedLanguage } from '~utils/multiLanguage'
import { SectionNavigationLink } from '~components/SectionNavigation'

import { usePublicFormContext } from '~features/public-form/PublicFormContext'

import {
  SidebarSectionMeta,
  useFormSections,
} from '../FormFields/FormSectionsContext'

interface SidebarLinkProps {
  /**
   * Whether the sidebar link is currently active
   */
  isActive: boolean

  /**
   * Section this link corresponds to
   */
  sectionMeta: SidebarSectionMeta
}

export const SidebarLink = ({
  isActive,
  sectionMeta,
}: SidebarLinkProps): JSX.Element => {
  const { i18n, t } = useTranslation()
  const { sectionRefs, setNavigatedSectionId } = useFormSections()
  const { miniHeaderRef, onMobileDrawerClose } = usePublicFormContext()

  const sectionRef = useMemo(
    () => sectionRefs[sectionMeta._id],
    [sectionMeta._id, sectionRefs],
  )

  const handleClick = useCallback(() => {
    if (!sectionRef || !sectionRef.current) return

    const headerOffset = miniHeaderRef.current?.clientHeight ?? 0
    const sectionPosition = sectionRef.current.getBoundingClientRect().top
    // Add additional buffer of 16px for scroll padding.
    const offsetPosition = sectionPosition - headerOffset - 16

    onMobileDrawerClose()

    window.scrollBy({
      top: offsetPosition,
      behavior: 'smooth',
    })
    // Remove scrolling on focus to prevent app from jumping immediately to the
    // element without smooth scrolling.
    sectionRef.current.focus({ preventScroll: true })
    setNavigatedSectionId(sectionMeta._id)
  }, [
    sectionRef,
    miniHeaderRef,
    onMobileDrawerClose,
    sectionMeta._id,
    setNavigatedSectionId,
  ])

  const selectedLanguage = i18n.language as Language
  const title = getValueInSelectedLanguage({
    defaultValue: sectionMeta.title,
    translations: sectionMeta.titleTranslations,
    selectedLanguage,
  })

  return (
    <SectionNavigationLink
      isActive={isActive}
      onClick={handleClick}
      screenReaderPrefix={t(
        'features.publicForm.components.sidebarLink.navigateToSection',
      )}
    >
      {title}
    </SectionNavigationLink>
  )
}
