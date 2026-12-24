import { HelmetProvider } from 'react-helmet-async'
import { QueryClient, QueryClientProvider } from 'react-query'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

import { FormId, Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'
import { createMockForm } from '~/mocks/msw/handlers/admin-form/form'
import { MOCK_USER } from '~/mocks/msw/handlers/user'
import { theme } from '~/theme'

import { AuthProvider } from '~contexts/AuthContext'
import { GrowthBookProvider } from '~contexts/GrowthbookContext'
import {
  LOGGED_IN_KEY,
  ROLLOUT_ANNOUNCEMENT_KEY_PREFIX,
} from '~constants/localStorage'
import { DASHBOARD_ROUTE, LOGIN_ROUTE } from '~constants/routes'
import { useLocalStorage } from '~hooks/useLocalStorage'
import { ApiService } from '~services/ApiService'

import { WorkspacePage } from '~features/workspace/WorkspacePage'

import { PrivateElement } from './PrivateElement'

const createAdmin = (name: string) => ({
  user: {
    ...MOCK_USER,
    _id: `${name}-id`,
    email: `${name}@example.com`,
    contact: '+6581234567',
  },
  forms: [
    createMockForm({ _id: `${name}-form` as FormId, title: `Form by ${name}` })
      .form,
  ],
})

const FIRST_ADMIN = createAdmin('first')
const SECOND_ADMIN = createAdmin('second')

const originalAdapter = ApiService.defaults.adapter

// Stand-in for the server: the test decides who is logged in and what each
// endpoint returns.
let server: Record<string, () => unknown>
let requests: string[]

const logInOnServer = ({ user, forms }: ReturnType<typeof createAdmin>) => {
  server['/user'] = () => user
  server['/admin/forms'] = () => forms
  server['/admin/workspaces'] = () => []
}

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const respond = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  const url = config.url ?? ''
  requests.push(url)
  const response = {
    config,
    headers: {},
    status: url in server ? 200 : 401,
    statusText: '',
  }
  if (!(url in server)) {
    throw new AxiosError('Unauthorized', undefined, config, null, {
      ...response,
      data: { message: 'User is unauthorized.' },
    })
  }
  return { ...response, data: await server[url]() }
}

const LoginPageStub = () => {
  const [, setIsAuthenticated] = useLocalStorage<boolean>(LOGGED_IN_KEY)
  return <button onClick={() => setIsAuthenticated(true)}>Log in</button>
}

const renderDashboard = () => {
  const router = createMemoryRouter(
    [
      {
        path: DASHBOARD_ROUTE,
        element: <PrivateElement element={<WorkspacePage />} />,
      },
      { path: LOGIN_ROUTE, element: <LoginPageStub /> },
    ],
    { initialEntries: [DASHBOARD_ROUTE] },
  )
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60 * 1000, retry: false } },
  })

  render(
    <HelmetProvider>
      {/* @ts-expect-error missing children in React Query v3 provider types */}
      <QueryClientProvider client={queryClient}>
        <ChakraProvider theme={theme}>
          <AuthProvider>
            <GrowthBookProvider>
              <RouterProvider router={router} />
            </GrowthBookProvider>
          </AuthProvider>
        </ChakraProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  )

  const logIn = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Log in' }))
    await act(() => router.navigate(DASHBOARD_ROUTE))
  }

  return { queryClient, logIn }
}

const logOutFromMenu = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: /first@example.com/i }),
  )
  await userEvent.click(
    await screen.findByRole('menuitem', { name: /log out/i }),
  )
}

const expireSession = async () => {
  delete server['/user']
  await act(() => ApiService.get('/user').catch(() => undefined))
}

beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

beforeEach(() => {
  requests = []
  server = { '/client/env': () => ({}), '/auth/logout': () => ({}) }
  ApiService.defaults.adapter = respond
  localStorage.setItem(LOGGED_IN_KEY, 'true')
  for (const { user } of [FIRST_ADMIN, SECOND_ADMIN]) {
    localStorage.setItem(ROLLOUT_ANNOUNCEMENT_KEY_PREFIX + user._id, 'true')
  }
})

afterEach(() => {
  ApiService.defaults.adapter = originalAdapter
  localStorage.clear()
})

describe.each([
  ['logging out from the menu', logOutFromMenu],
  ['the session expiring', expireSession],
])('after %s', (_, endSession) => {
  it("does not show the next admin the previous admin's forms", async () => {
    logInOnServer(FIRST_ADMIN)
    const { logIn } = renderDashboard()
    await screen.findByText('Form by first')

    await endSession()
    await screen.findByRole('button', { name: 'Log in' })
    const secondAdminForms = createDeferred<unknown>()
    logInOnServer(SECOND_ADMIN)
    server['/admin/forms'] = () => secondAdminForms.promise
    await logIn()

    expect(screen.queryByText('Form by first')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(requests.filter((url) => url === '/admin/forms')).toHaveLength(2),
    )
    expect(screen.queryByText('Form by first')).not.toBeInTheDocument()

    await act(async () => secondAdminForms.resolve(SECOND_ADMIN.forms))
    expect(await screen.findByText('Form by second')).toBeInTheDocument()
    expect(screen.queryByText('Form by first')).not.toBeInTheDocument()
  })

  it('keeps only the public env in the cache', async () => {
    logInOnServer(FIRST_ADMIN)
    const { queryClient } = renderDashboard()
    await screen.findByText('Form by first')

    await endSession()
    await screen.findByRole('button', { name: 'Log in' })

    const cachedData = queryClient
      .getQueriesData({ predicate: ({ state }) => state.data !== undefined })
      .map(([queryKey]) => queryKey)
    expect(cachedData).toEqual([['env']])
    expect(requests.filter((url) => url === '/client/env')).toHaveLength(1)
  })
})

it('ignores a dashboard response that arrives after logout', async () => {
  logInOnServer(FIRST_ADMIN)
  const { queryClient } = renderDashboard()
  await screen.findByText('Form by first')

  const lateForms = createDeferred<unknown>()
  server['/admin/forms'] = () => lateForms.promise
  act(() => {
    queryClient.invalidateQueries(['dashboard'])
  })
  await logOutFromMenu()
  await screen.findByRole('button', { name: 'Log in' })
  await act(async () => lateForms.resolve(FIRST_ADMIN.forms))

  expect(queryClient.getQueryData(['dashboard'])).toBeUndefined()
})
