import { ReactElement, ReactNode } from 'react'

import Button from '~components/Button'

export interface WorkflowActionTriggerProps {
  icon: ReactElement
  isDanger?: boolean
  isDisabled?: boolean
  onClick: () => void
  children: ReactNode
}

/** The control an admin clicks to start a workflow action. */
export const WorkflowActionTrigger = ({
  icon,
  isDanger,
  ...props
}: WorkflowActionTriggerProps): JSX.Element => (
  <Button
    size="sm"
    variant="outline"
    colorScheme={isDanger ? 'danger' : 'secondary'}
    leftIcon={icon}
    {...props}
  />
)
