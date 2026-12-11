import { useState } from 'react'
import { FormControl, FormLabel } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AllowedFileTypesSelect } from './AllowedFileTypesSelect'

const Harness = ({ onChange }: { onChange: (value: string[]) => void }) => {
  const [value, setValue] = useState<string[]>([])
  return (
    <FormControl>
      <FormLabel>File types allowed</FormLabel>
      <AllowedFileTypesSelect
        value={value}
        onChange={(next) => {
          onChange(next)
          setValue(next)
        }}
      />
    </FormControl>
  )
}

// Typed text is highlighted in pieces, so match options on their text.
const getOption = (label: string) => {
  const option = screen
    .getAllByRole('option')
    .find((o) => o.textContent === label)
  if (!option) throw new Error(`No option "${label}"`)
  return option
}

describe('AllowedFileTypesSelect', () => {
  it('filters as you type, and ticks a whole category or one file type', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const input = screen.getByRole('combobox', { name: 'File types allowed' })

    await userEvent.type(input, 'audio{Enter}')
    expect(screen.queryByRole('option', { name: 'PDF' })).toBeNull()
    expect(onChange).toHaveBeenLastCalledWith(['.m4a', '.mp3', '.wav'])
    expect(input).toHaveValue('audio')

    // An extension's category isn't a match, so Enter unticks only .mp3.
    await userEvent.clear(input)
    await userEvent.type(input, 'mp3{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['.m4a', '.wav'])

    await userEvent.clear(input)
    expect(getOption('Audio')).toHaveAttribute('aria-checked', 'mixed')
  })
})
