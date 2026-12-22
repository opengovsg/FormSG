import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import * as stories from './EditAttachment.stories'

// Render every option: the virtual list shows none in jsdom.
vi.mock('react-virtuoso', () => ({
  Virtuoso: ({
    data = [],
    itemContent,
  }: {
    data?: unknown[]
    itemContent: (index: number, item: unknown) => React.ReactNode
  }) => <>{data.map((item, index) => itemContent(index, item))}</>,
}))

const { StorageForm } = composeStories(stories)

describe('EditAttachment', () => {
  it('offers every size from 1 to 20 MB on storage forms', async () => {
    render(<StorageForm />)

    await userEvent.click(
      await screen.findByRole('combobox', { name: /maximum size/i }),
    )

    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(
      Array.from({ length: 20 }, (_, i) => `${i + 1} MB`),
    )
  })
})
