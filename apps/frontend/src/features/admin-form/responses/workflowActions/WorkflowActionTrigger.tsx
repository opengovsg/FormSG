import { ReactElement, ReactNode } from 'react'

import Button from '~components/Button'
import Menu from '~components/Menu'

export interface WorkflowActionTriggerProps {
  /** Renders as an item of the surrounding menu instead of a button. */
  asMenuItem?: boolean
  icon: ReactElement
  isDanger?: boolean
  isDisabled?: boolean
  onClick: () => void
  children: ReactNode
}

export const WorkflowActionTrigger = ({
  asMenuItem,
  icon,
  isDanger,
  ...props
}: WorkflowActionTriggerProps): JSX.Element =>
  asMenuItem ? (
    <Menu.Item
      icon={icon}
      color={isDanger ? 'danger.500' : undefined}
      // Greyed-out items stay reachable by keyboard, so they're heard.
      isFocusable
      {...props}
    />
  ) : (
    <Button
      size="sm"
      variant="outline"
      colorScheme={isDanger ? 'danger' : 'secondary'}
      leftIcon={icon}
      {...props}
    />
  )
