import { QueryClient, QueryClientProvider } from 'react-query'
import { MemoryRouter } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  AdminFormDto,
  FormAuthType,
  FormId,
  FormResponseMode,
  FormStatus,
  Language,
} from 'formsg-shared/types'

import i18n from '~/i18n/i18n'
import { createMockForm } from '~/mocks/msw/handlers/admin-form/form'
import { MOCK_USER } from '~/mocks/msw/handlers/user'
import { theme } from '~/theme'

import * as formService from '~features/admin-form/common/AdminViewFormService'
import { adminFormKeys } from '~features/admin-form/common/queries'
import { adminFormSettingsKeys } from '~features/admin-form/settings/queries'
import * as settingsService from '~features/admin-form/settings/SettingsService'
import { goGovKeys } from '~features/link-shortener/queries'
import { userKeys } from '~features/user/queries'

import { ShareFormModal } from './ShareFormModal'

const formId = '620115cf3bc125001349fa01' as FormId

const renderWorkspaceShare = (
  status: FormStatus,
  canEdit: boolean,
  formOverrides: Partial<AdminFormDto> = {},
  seedSettings = true,
  seedForm = true,
) => {
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, retry: false, refetchOnMount: false },
    },
  })
  const form = createMockForm({ _id: formId, status, ...formOverrides }).form
  const onClose = vi.fn()
  client.setQueryData(userKeys.base, {
    ...MOCK_USER,
    email: canEdit ? form.admin.email : 'viewer@example.com',
  })
  if (seedForm) client.setQueryData(adminFormKeys.id(formId), form)
  if (seedSettings) client.setQueryData(adminFormSettingsKeys.id(formId), form)
  client.setQueryData(adminFormKeys.collaborators(formId), [
    { email: 'viewer@example.com', write: false },
  ])
  client.setQueryData(goGovKeys.id(formId), { goLinkSuffix: '' })
  client.setQueryData(['env'], {})

  render(
    // @ts-expect-error missing children in React Query v3 provider types
    <QueryClientProvider client={client}>
      <ChakraProvider theme={theme}>
        <MemoryRouter initialEntries={['/workspace']}>
          <ShareFormModal
            isOpen
            onClose={onClose}
            formId={formId}
            isFormPrivate={status === FormStatus.Private}
          />
        </MemoryRouter>
      </ChakraProvider>
    </QueryClientProvider>,
  )
  return { user: userEvent.setup(), onClose }
}

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  return i18n.changeLanguage(Language.ENGLISH)
})
afterAll(() => {
  delete (Element.prototype as Partial<Pick<Element, 'scrollIntoView'>>)
    .scrollIntoView
})
afterEach(() => vi.restoreAllMocks())

describe('sharing a form from the workspace', () => {
  it('shows a viewer the status and keeps the existing closed-form copy actions', async () => {
    const { user } = renderWorkspaceShare(FormStatus.Private, false)
    await waitFor(() => expect(screen.getByText('CLOSED')).toBeVisible())
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Copy respondent form link' }),
    ).toBeEnabled()

    await user.click(screen.getByRole('tab', { name: 'Template' }))
    expect(
      screen.getByRole('button', { name: /copy link to use this form/i }),
    ).toBeDisabled()

    await user.click(screen.getByRole('tab', { name: 'Embed' }))
    expect(
      screen.getByRole('button', { name: /copy html code/i }),
    ).toBeEnabled()
  })

  it('retries a failed workspace form lookup before enabling the editor toggle', async () => {
    const lookup = vi
      .spyOn(formService, 'getAdminFormView')
      .mockRejectedValueOnce(new Error('Form unavailable'))
      .mockResolvedValueOnce(
        createMockForm({ _id: formId, status: FormStatus.Private }).form,
      )
    const { user } = renderWorkspaceShare(
      FormStatus.Private,
      true,
      {},
      true,
      false,
    )
    const retry = await screen.findByRole('button', { name: 'Try again' })
    expect(screen.getByText('CLOSED')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Embed' }))
    await user.click(retry)
    expect(
      await screen.findByRole('checkbox', { name: 'Toggle form status' }),
    ).toBeEnabled()
    expect(screen.getByRole('tab', { name: 'Embed' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(lookup.mock.calls).toEqual([[formId], [formId]])
  })

  it('uses confirmed status and retries a failed Settings request before allowing changes', async () => {
    const getSettings = vi
      .spyOn(settingsService, 'getFormSettings')
      .mockRejectedValueOnce(new Error('Settings unavailable'))
      .mockResolvedValueOnce(
        createMockForm({ _id: formId, status: FormStatus.Public }).form,
      )
    const { user } = renderWorkspaceShare(FormStatus.Public, true, {}, false)

    const retry = await screen.findByRole('button', { name: 'Try again' })
    expect(screen.getByText('OPEN')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await user.click(retry)
    expect(
      await screen.findByRole('checkbox', { name: 'Toggle form status' }),
    ).toBeChecked()
    expect(getSettings).toHaveBeenCalledTimes(2)
  })

  it('links a blocked editor directly to the Singpass settings of this form', async () => {
    const { user, onClose } = renderWorkspaceShare(FormStatus.Private, true, {
      authType: FormAuthType.CP,
    })
    const toggle = await screen.findByRole('checkbox', {
      name: 'Toggle form status',
    })
    expect(toggle).toBeDisabled()
    expect(
      screen.getByText(/add a valid corppass e-service id/i),
    ).toBeInTheDocument()
    const fix = screen.getByRole('link', { name: 'Fix in Settings' })
    expect(fix).toHaveAttribute(
      'href',
      '/admin/form/' + formId + '/settings/singpass',
    )
    await user.click(fix)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('returns to the same Share tab when the admin cancels the opening flow', async () => {
    const { user, onClose } = renderWorkspaceShare(FormStatus.Private, true, {
      responseMode: FormResponseMode.Encrypt,
      publicKey: 'test-public-key',
    })
    await user.click(screen.getByRole('tab', { name: 'Embed' }))
    await user.click(
      await screen.findByRole('checkbox', { name: 'Toggle form status' }),
    )
    const activation = await screen.findByRole('dialog', {
      name: 'Enter your secret key to activate your form.',
    })
    await user.click(within(activation).getByRole('button', { name: /close/i }))
    expect(onClose).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'Embed' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    )
    expect(
      screen.getByRole('checkbox', { name: 'Toggle form status' }),
    ).not.toBeChecked()
  })

  it('keeps the active tab and last confirmed status after a failed close, then retries', async () => {
    const updateStatus = vi
      .spyOn(settingsService, 'updateFormStatus')
      .mockRejectedValueOnce(new Error('Could not close form'))
      .mockResolvedValueOnce(
        createMockForm({ _id: formId, status: FormStatus.Private }).form,
      )
    const { user } = renderWorkspaceShare(FormStatus.Public, true)
    await user.click(screen.getByRole('tab', { name: 'Template' }))
    const toggle = await screen.findByRole('checkbox', {
      name: 'Toggle form status',
    })
    expect(toggle).toBeChecked()

    await user.click(toggle)
    await waitFor(() =>
      expect(updateStatus).toHaveBeenCalledWith(formId, FormStatus.Private),
    )
    expect(
      await within(screen.getByRole('dialog')).findByRole('alert'),
    ).toHaveTextContent('Could not close form')
    expect(toggle).toBeChecked()
    const templateCopy = screen.getByRole('button', {
      name: /copy link to use this form/i,
    })
    expect(templateCopy).toBeEnabled()

    await user.click(toggle)
    await waitFor(() => expect(toggle).not.toBeChecked())
    expect(screen.getByRole('tab', { name: 'Template' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByRole('button', { name: /copy link to use this form/i }),
    ).toBeDisabled()
  })
})
