import { memo } from 'react'
import { useTranslation } from 'react-i18next'

import { UnsavedChangesModal } from './UnsavedChangesModal'
import { useNavigationPrompt } from './useNavigationPrompt'

interface NavigationPromptProps {
  /** Whether modal should appear. */
  when: boolean
  /** Modal header title. Defaults to the text for the modal header for the current locale */
  title?: string
  /** Modal body content. Defaults to the text for the modal body for the current locale */
  description?: string
  /**
   * Text to display for the confirmation button.
   * Defaults to the text for the confirmation button for the current locale
   */
  confirmButtonText?: string
  /**
   * Text to display for the cancel button.
   * Defaults to the text for the cancel button for the current locale
   */
  cancelButtonText?: string
}
export const NavigationPrompt = memo(
  ({
    when,
    title,
    description,
    confirmButtonText,
    cancelButtonText,
  }: NavigationPromptProps) => {
    const { t } = useTranslation()
    const { isPromptShown, onCancel, onConfirm } = useNavigationPrompt(when)

    const defaultText = t('features.adminForm.modals.unsavedChanges', {
      returnObjects: true,
    })

    return (
      <UnsavedChangesModal
        onCancel={onCancel}
        onConfirm={onConfirm}
        isOpen={isPromptShown}
        onClose={onCancel}
        confirmButtonText={confirmButtonText ?? defaultText.confirmButtonText}
        cancelButtonText={cancelButtonText ?? defaultText.cancelButtonText}
        title={title ?? defaultText.title}
        description={description ?? defaultText.description}
      />
    )
  },
)
