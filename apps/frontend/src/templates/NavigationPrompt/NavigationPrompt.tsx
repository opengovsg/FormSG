import { memo } from 'react'

import { UnsavedChangesModal } from './UnsavedChangesModal'
import { useNavigationPrompt } from './useNavigationPrompt'

interface NavigationPromptProps {
  /** Whether modal should appear. */
  when: boolean
  /** Modal header title. Defaults to the translated unsaved changes title. */
  title?: string
  /** Modal body content. Defaults to the translated unsaved changes description. */
  description?: string
  /** Text to display for the confirmation button. Defaults to the translated discard text. */
  confirmButtonText?: string
  /** Text to display for the cancel button. Defaults to the translated stay text. */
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
    const { isPromptShown, onCancel, onConfirm } = useNavigationPrompt(when)

    return (
      <UnsavedChangesModal
        onCancel={onCancel}
        onConfirm={onConfirm}
        isOpen={isPromptShown}
        onClose={onCancel}
        confirmButtonText={confirmButtonText}
        cancelButtonText={cancelButtonText}
        title={title}
        description={description}
      />
    )
  },
)
