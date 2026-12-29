import { render, screen } from '@testing-library/react'

import { PeekCard } from './PeekCard'

describe('PeekCard', () => {
  it('should render the title, and the subtitle only when given one', () => {
    const { rerender } = render(
      <PeekCard
        title="Nice, Step 2 is all set"
        subtitle="Would you like to add another step?"
        actions={[{ label: 'Done', onClick: () => undefined }]}
      />,
    )

    expect(screen.getByText('Nice, Step 2 is all set')).toBeInTheDocument()
    expect(
      screen.getByText('Would you like to add another step?'),
    ).toBeInTheDocument()

    rerender(
      <PeekCard
        title="Nice, Step 2 is all set"
        actions={[{ label: 'Done', onClick: () => undefined }]}
      />,
    )

    expect(screen.getByText('Nice, Step 2 is all set')).toBeInTheDocument()
    expect(
      screen.queryByText('Would you like to add another step?'),
    ).not.toBeInTheDocument()
  })

  it('should stretch each action to full width on a phone', () => {
    render(
      <PeekCard
        title="Nice, Step 2 is all set"
        actions={[
          { label: "No, I'm done", onClick: () => undefined },
          { label: 'Yes, add a step', onClick: () => undefined },
        ]}
      />,
    )

    screen.getAllByRole('button').forEach((button) => {
      expect(button).toHaveStyle({ width: '100%' })
    })
  })
})
