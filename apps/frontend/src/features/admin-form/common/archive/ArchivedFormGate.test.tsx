import { MemoryRouter, Route, Routes } from 'react-router'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { composeStory } from '@storybook/react-vite'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import {
  AdminFormDto,
  FormArchiveStatus,
  FormResponseMode,
} from 'formsg-shared/types/form/form'

import {
  getAdminFormCollaborators,
  getAdminFormView,
} from '~/mocks/msw/handlers/admin-form'
import { getUser } from '~/mocks/msw/handlers/user'

import { FORM_ARCHIVE_PENDING_EVENT } from '~constants/events'

import { AdminFormLayout } from '../AdminFormLayout'

const FORM_ID = '61540ece3d4a6e50ac0cc6ff'
const TITLE = 'This form has been archived'

const PENDING_FORM = {
  archiveMetadata: {
    status: FormArchiveStatus.Pending,
    lastModifiedAt: '2026-12-21T00:00:00.000Z',
  },
} as Partial<AdminFormDto>

const renderForm = async ({
  flagOn = true,
  overrides = PENDING_FORM,
}: { flagOn?: boolean; overrides?: Partial<AdminFormDto> } = {}) => {
  const growthbook = new GrowthBook({
    features: {
      [featureFlags.inactiveFormArchive]: { defaultValue: flagOn },
    },
  })
  const Story = composeStory(
    {
      render: () => (
        <GrowthBookProvider growthbook={growthbook}>
          <MemoryRouter initialEntries={[`/admin/form/${FORM_ID}`]}>
            <Routes>
              <Route path="/admin/form/:formId" element={<AdminFormLayout />}>
                <Route index element={<div>Builder</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </GrowthBookProvider>
      ),
      parameters: {
        msw: {
          handlers: {
            default: [
              getAdminFormView({ mode: FormResponseMode.Encrypt, overrides }),
              getUser(),
              getAdminFormCollaborators(),
            ],
          },
        },
      },
    },
    { title: 'Tests/ArchivedFormGate' },
  )
  await act(async () => {
    render(<Story />)
  })
}

describe('ArchivedFormGate', () => {
  it('tells the admin on entry that the form is archived, then closes', async () => {
    await renderForm()

    expect(
      await screen.findByRole('dialog', { name: TITLE }),
    ).toBeInTheDocument()
    expect(screen.getByText('Builder')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'View form' }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  })

  it('shows the modal again when a request is refused for the archived form', async () => {
    await renderForm()
    await userEvent.click(
      await screen.findByRole('button', { name: 'View form' }),
    )
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )

    act(() => {
      window.dispatchEvent(new Event(FORM_ARCHIVE_PENDING_EVENT))
    })

    expect(
      await screen.findByRole('dialog', { name: TITLE }),
    ).toBeInTheDocument()
  })

  it('stays quiet when the flag is off', async () => {
    await renderForm({ flagOn: false })

    await screen.findByText('Builder')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays quiet for a form that is not pending archive', async () => {
    await renderForm({ overrides: {} })

    await screen.findByText('Builder')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
