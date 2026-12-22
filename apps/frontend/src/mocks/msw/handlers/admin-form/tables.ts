import { delay as MswDelay, http, HttpResponse } from 'msw'

import {
  DateString,
  TablesColumnDto,
  TablesConnectionDto,
  TablesDropdownChoice,
  TablesDropdownDto,
  TablesPrefillChoice,
  TablesPrefillDto,
  TablesTableDto,
} from 'formsg-shared/types'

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

/** What the user can edit in Tables. */
export const MOCK_TABLES: (TablesTableDto & { columns: TablesColumnDto[] })[] =
  [
    {
      id: 'people',
      name: 'People',
      databaseName: 'Volunteers 2026',
      getsResponses: true,
      columns: [
        { id: 'name', name: 'Full name', type: 'text' },
        { id: 'nric', name: 'NRIC', type: 'text' },
        { id: 'years', name: 'Years', type: 'number' },
        { id: 'role', name: 'Preferred role', type: 'single_select' },
      ],
    },
    {
      id: 'team',
      name: 'Team',
      databaseName: 'Volunteers 2026',
      columns: [{ id: 'team-nric', name: 'NRIC', type: 'text' }],
    },
    {
      id: 'shifts',
      name: 'Shifts',
      databaseName: 'Volunteers 2026',
      columns: [{ id: 'places', name: 'Places', type: 'number' }],
    },
  ]

/** The questions of a form that MOCK_TABLES_PREFILLS.setUp belongs to. */
export const MOCK_TABLES_QUESTIONS = {
  name: '5da04eafe397fc0013f63d01',
  years: '5da04eafe397fc0013f63d02',
  role: '5da04eafe397fc0013f63d03',
} as const

const MOCK_PREFILL = {
  prefillId: '66666666-7777-4888-9999-000000000000',
  setUpBy: 'mei@example.gov.sg',
  setUpAt: '2026-01-02T03:04:05.000Z' as DateString,
  onSubmit: 'add' as const,
}

export const MOCK_TABLES_PREFILLS = {
  none: { usesSingpass: true, canSetUp: true, canUpdateRows: true },
  setUp: {
    usesSingpass: true,
    canSetUp: true,
    canUpdateRows: true,
    prefill: {
      ...MOCK_PREFILL,
      details: {
        table: MOCK_TABLES[0],
        matchColumn: { id: 'nric', name: 'NRIC' },
        fields: [
          {
            questionId: MOCK_TABLES_QUESTIONS.name,
            column: { id: 'name', name: 'Full name' },
          },
          {
            questionId: MOCK_TABLES_QUESTIONS.years,
            column: { id: 'years', name: 'Years' },
          },
        ],
      },
    },
  },
  /** Set up in a database that this user cannot edit. */
  hidden: {
    usesSingpass: true,
    canSetUp: true,
    canUpdateRows: true,
    prefill: MOCK_PREFILL,
  },
} satisfies Record<string, TablesPrefillDto>

/** Remembers what is saved and removed, as the server does. */
export const tablesPrefillHandlers = ({
  prefill = MOCK_TABLES_PREFILLS.none,
  tables = MOCK_TABLES,
  delay = 0,
}: {
  prefill?: TablesPrefillDto
  tables?: typeof MOCK_TABLES
  delay?: number | 'infinite'
} = {}) => {
  let current = prefill
  return [
    http.get(`${PATH}/prefill`, async () => {
      await MswDelay(delay)
      return HttpResponse.json(current)
    }),
    http.get(`${PATH}/prefill/options`, () => HttpResponse.json(tables)),
    http.get<{ tableId: string }>(
      `${PATH}/prefill/options/:tableId`,
      ({ params }) =>
        HttpResponse.json(
          tables.find(({ id }) => id === params.tableId)?.columns,
        ),
    ),
    http.post<never, TablesPrefillChoice>(
      `${PATH}/prefill`,
      async ({ request }) => {
        const choice = await request.json()
        const table = tables.find(({ id }) => id === choice.tableId)
        const column = (id: string) => table!.columns.find((c) => c.id === id)!
        current = {
          ...current,
          prefill: {
            ...MOCK_PREFILL,
            onSubmit: choice.onSubmit ?? 'add',
            details: {
              table: table!,
              matchColumn: column(choice.matchColumnId),
              fields: choice.fields.map(({ questionId, columnId }) => ({
                questionId,
                column: column(columnId),
              })),
            },
          },
        }
        return HttpResponse.json(current)
      },
    ),
    http.post(`${PATH}/prefill/remove`, () => {
      current = { ...current, prefill: undefined }
      return HttpResponse.json(current)
    }),
  ]
}

const MOCK_SOURCE = {
  sourceId: '77777777-8888-4999-8000-111111111111',
  setUpBy: 'mei@example.gov.sg',
  setUpAt: '2026-01-02T03:04:05.000Z' as DateString,
  refreshedAt: '2026-02-03T04:05:06.000Z' as DateString,
  missingInLogic: [],
}

export const MOCK_TABLES_DROPDOWNS = {
  none: {
    canSetUp: true,
    isUsedForRouting: false,
    field: { fieldOptions: ['Option 1', 'Option 2', 'Option 3'] },
  },
  setUp: {
    canSetUp: true,
    isUsedForRouting: false,
    field: { fieldOptions: ['First aid', 'Registration desk', 'Usher'] },
    source: {
      ...MOCK_SOURCE,
      details: {
        table: MOCK_TABLES[0],
        column: { id: 'role', name: 'Preferred role' },
      },
    },
  },
  /** From a database that this user cannot edit. */
  hidden: {
    canSetUp: true,
    isUsedForRouting: false,
    field: { fieldOptions: ['First aid', 'Registration desk', 'Usher'] },
    source: MOCK_SOURCE,
  },
} satisfies Record<string, TablesDropdownDto>

/** Remembers what is chosen and stopped, as the server does. */
export const tablesDropdownHandlers = ({
  dropdown = MOCK_TABLES_DROPDOWNS.none,
  tables = MOCK_TABLES,
}: {
  dropdown?: TablesDropdownDto
  tables?: typeof MOCK_TABLES
} = {}) => {
  let current: TablesDropdownDto = dropdown
  return [
    http.get(`${PATH}/dropdowns/:fieldId`, () => HttpResponse.json(current)),
    http.post<never, TablesDropdownChoice>(
      `${PATH}/dropdowns/:fieldId`,
      async ({ request }) => {
        const { tableId, columnId, acceptsPersonal } = await request.json()
        if (columnId.includes('nric') && !acceptsPersonal) {
          return HttpResponse.json({ message: 'personal' }, { status: 422 })
        }
        const table = tables.find(({ id }) => id === tableId)!
        current = {
          ...MOCK_TABLES_DROPDOWNS.setUp,
          source: {
            ...MOCK_SOURCE,
            details: {
              table,
              column: table.columns.find(({ id }) => id === columnId),
            },
          },
        }
        return HttpResponse.json(current)
      },
    ),
    http.post(`${PATH}/dropdowns/:fieldId/remove`, () => {
      current = { ...current, source: undefined }
      return HttpResponse.json(current)
    }),
  ]
}
