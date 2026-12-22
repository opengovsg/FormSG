import { delay as MswDelay, http, HttpResponse } from 'msw'

import { DateString, TablesConnectionDto } from 'formsg-shared/types'

const PATH = '/api/v3/admin/forms/:formId/tables'

export const MOCK_TABLES_CONNECT_URL =
  'https://tables.example.com/connect?form=61540ece3d4a6e50ac0cc6ff'

export const MOCK_TABLES_CONNECTIONS = {
  none: {
    status: 'none',
    takesPayments: false,
    connectUrl: MOCK_TABLES_CONNECT_URL,
  },
  connected: {
    status: 'connected',
    connectionId: '11111111-2222-4333-8444-555555555555',
    databaseName: 'Volunteers 2026',
    connectedBy: 'mei@example.gov.sg',
    connectedAt: '2026-01-02T03:04:05.000Z' as DateString,
    takesPayments: false,
    connectUrl: MOCK_TABLES_CONNECT_URL,
  },
  disconnected: {
    status: 'disconnected',
    databaseName: 'Volunteers 2026',
    disconnectedAt: '2026-02-03T04:05:06.000Z' as DateString,
    isTablesTold: true,
    takesPayments: false,
    connectUrl: MOCK_TABLES_CONNECT_URL,
  },
} as const satisfies Record<string, TablesConnectionDto>

/** Remembers a disconnection, as the server does. */
export const tablesConnectionHandlers = ({
  connection,
  afterDisconnecting = MOCK_TABLES_CONNECTIONS.disconnected,
  delay = 0,
}: {
  connection: TablesConnectionDto
  afterDisconnecting?: TablesConnectionDto
  delay?: number | 'infinite'
}) => {
  let current = connection
  return [
    http.get(PATH, async () => {
      await MswDelay(delay)
      return HttpResponse.json(current)
    }),
    http.post(`${PATH}/disconnect`, () => {
      current = afterDisconnecting
      return HttpResponse.json(current)
    }),
  ]
}
