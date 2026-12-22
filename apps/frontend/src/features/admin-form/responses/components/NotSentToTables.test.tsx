import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'

import * as stories from './NotSentToTables.stories'

const { InOneResponse, InTheList } = composeStories(stories)

describe('NotSentToTables', () => {
  it.each([
    { name: 'the list', Story: InTheList },
    { name: 'one response', Story: InOneResponse },
  ])('says in $name that nothing is lost, and offers no retry', ({ Story }) => {
    render(<Story />)

    expect(screen.getByText('Not sent to Tables')).toBeInTheDocument()
    expect(screen.getByText(/still in FormSG/)).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
