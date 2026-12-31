import { forwardRef } from 'react'

import { SelectCombobox } from '../components/SelectCombobox'
import { SelectMenu } from '../components/SelectMenu'
import { SelectPopoverProvider } from '../components/SelectPopover'

import {
  SingleSelectProvider,
  SingleSelectProviderProps,
} from './SingleSelectProvider'

export type SingleSelectProps = Omit<SingleSelectProviderProps, 'children'> & {
  /** Keep the options in the active dialog's accessibility and focus boundary. */
  portalMenu?: boolean
}

export const SingleSelect = forwardRef<HTMLInputElement, SingleSelectProps>(
  ({ portalMenu, ...props }, ref): JSX.Element => {
    return (
      <SingleSelectProvider {...props}>
        <SelectPopoverProvider>
          <SelectCombobox ref={ref} />
          <SelectMenu portalMenu={portalMenu} />
        </SelectPopoverProvider>
      </SingleSelectProvider>
    )
  },
)
