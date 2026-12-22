import { QueryClient, QueryClientProvider } from 'react-query'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { composeStories } from '@storybook/react-vite'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import {
  FormArchiveStatus,
  FormAuthType,
  FormResponseMode,
  FormStatus,
  WorkflowType,
} from 'formsg-shared/types'

import {
  createMockForm,
  MOCK_MYINFO_NAME_FIELD,
} from '~/mocks/msw/handlers/admin-form/form'
import { theme } from '~/theme'

import { adminFormKeys } from '~features/admin-form/common/queries'

import { adminFormSettingsKeys } from '../queries'
import * as pageStories from '../SettingsGeneralPage.stories'

import { FormStatusToggle } from './FormStatusToggle'

const { OpeningFormWithoutOrigin, OpeningFormWithOrigin } =
  composeStories(pageStories)

const SECRET_KEY_LABEL = 'Enter or upload Secret Key'

const turnFormOn = async (Story: typeof OpeningFormWithoutOrigin) => {
  await act(async () => {
    render(<Story />)
  })
  const user = userEvent.setup()
  await user.click(
    await screen.findByRole('checkbox', { name: 'Toggle form status' }),
  )
  return user
}

describe('opening a form', () => {
  it('asks how it was collected before FormSG, then the secret key, when the form has no origin', async () => {
    const user = await turnFormOn(OpeningFormWithoutOrigin)

    expect(
      await screen.findByText('Before FormSG, how did you collect this?'),
    ).toBeInTheDocument()
    expect(screen.queryByText(SECRET_KEY_LABEL)).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Digitally' }))
    await user.click(screen.getByRole('button', { name: /next step/i }))

    expect(await screen.findByText(SECRET_KEY_LABEL)).toBeInTheDocument()
  })

  it('goes straight to the secret key when the form already has an origin', async () => {
    await turnFormOn(OpeningFormWithOrigin)

    expect(await screen.findByText(SECRET_KEY_LABEL)).toBeInTheDocument()
    expect(
      screen.queryByText('Before FormSG, how did you collect this?'),
    ).not.toBeInTheDocument()
  })
})

it('opens the affected workflow step from Share when its login cannot fill a field', async () => {
  const step = {
    workflow_type: WorkflowType.Static as const,
    emails: [],
    edit: [],
  }
  const form = createMockForm({
    status: FormStatus.Private,
    responseMode: FormResponseMode.Multirespondent,
    authType: FormAuthType.MyInfo,
    form_fields: [MOCK_MYINFO_NAME_FIELD],
    workflow: [
      { ...step, _id: 'first' },
      {
        ...step,
        _id: 'affected',
        auth: { auth_type: FormAuthType.CP, esrvc_id: 'AGENCY-1' },
        edit: [MOCK_MYINFO_NAME_FIELD._id],
      },
    ],
  }).form
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } },
  })
  client.setQueryData(adminFormKeys.id(form._id), form)
  client.setQueryData(adminFormSettingsKeys.id(form._id), form)
  const router = createMemoryRouter([
    {
      path: '/',
      element: <FormStatusToggle source="Share" formId={form._id} />,
    },
    { path: '/admin/form/:formId', element: <div /> },
  ])
  render(
    // @ts-expect-error missing children in React Query v3 provider types
    <QueryClientProvider client={client}>
      <ChakraProvider theme={theme}>
        <RouterProvider router={router} />
      </ChakraProvider>
    </QueryClientProvider>,
  )
  expect(await screen.findByText(/Step 2 needs Singpass login/)).toBeVisible()
  await userEvent
    .setup()
    .click(screen.getByRole('link', { name: 'Fix in Workflow' }))
  expect(router.state.location.state).toEqual({
    openWorkflowTab: true,
    stepId: 'affected',
  })
})

it('shows an archived form as closed with the switch off and disabled', async () => {
  const form = createMockForm({
    status: FormStatus.Public,
    responseMode: FormResponseMode.Multirespondent,
    archiveMetadata: {
      status: FormArchiveStatus.Pending,
      lastModifiedAt: '2026-12-22T00:00:00.000Z',
    },
  } as never).form
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } },
  })
  client.setQueryData(adminFormKeys.id(form._id), form)
  client.setQueryData(adminFormSettingsKeys.id(form._id), form)
  const growthbook = new GrowthBook({
    features: { [featureFlags.inactiveFormArchive]: { defaultValue: true } },
  })
  const router = createMemoryRouter([
    { path: '/', element: <FormStatusToggle formId={form._id} /> },
  ])
  render(
    <GrowthBookProvider growthbook={growthbook}>
      {/* @ts-expect-error missing children in React Query v3 provider types */}
      <QueryClientProvider client={client}>
        <ChakraProvider theme={theme}>
          <RouterProvider router={router} />
        </ChakraProvider>
      </QueryClientProvider>
    </GrowthBookProvider>,
  )
  expect(await screen.findByTestId('form-status')).toHaveTextContent(/CLOSED/i)
  const toggle = screen.getByRole('checkbox', { name: 'Toggle form status' })
  expect(toggle).not.toBeChecked()
  expect(toggle).toBeDisabled()
})
