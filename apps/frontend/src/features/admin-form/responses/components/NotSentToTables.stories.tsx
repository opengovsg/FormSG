import { Stack } from '@chakra-ui/react'
import { Meta, StoryFn } from '@storybook/react-vite'

import { NotSentToTablesBadge, NotSentToTablesMessage } from './NotSentToTables'

export default {
  title: 'Features/AdminForm/Responses/NotSentToTables',
  parameters: { a11y: { test: 'error' } },
} as Meta

export const InTheList: StoryFn = () => (
  <Stack spacing="1rem">
    <NotSentToTablesMessage about="list" />
    <NotSentToTablesBadge />
  </Stack>
)

export const InOneResponse: StoryFn = () => (
  <Stack spacing="0.5rem">
    <NotSentToTablesBadge />
    <NotSentToTablesMessage about="response" />
  </Stack>
)
