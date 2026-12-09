import { VersionQuestion } from './compareVersions'
import { SettingChange, settingsTitle } from './settingNames'

interface BaseEntry {
  id: string
  /** ISO time */
  at: string
  /** Officer email, or 'FormSG' when FormSG acted by itself */
  who: string
  /** Set when the officer acted through MCP or the API */
  via?: string
  summary: string
}

export interface ContentEntry extends BaseEntry {
  kind: 'content'
  questions: VersionQuestion[]
  /** Changes outside the questions, named above the preview */
  otherChanges?: string[]
  /** Why this version can be viewed but not restored */
  restoreBlockedReason?: string
  /** The form as it was just before History started, with nothing marked */
  isHistoryStart?: boolean
}

interface SettingsEntry extends BaseEntry {
  kind: 'settings'
  changes: SettingChange[]
  /** Why, when FormSG made the change itself */
  reason?: string
}

/** Collaborator changes and response access: what happened, line by line */
interface DetailsEntry extends BaseEntry {
  kind: 'collaborators' | 'responses'
  details: string[]
}

export type HistoryEntry = ContentEntry | SettingsEntry | DetailsEntry

/** Settings titles are built from the setting names, never written by hand */
const settings = (
  entry: Omit<SettingsEntry, 'kind' | 'summary'>,
): SettingsEntry => ({
  ...entry,
  kind: 'settings',
  summary: settingsTitle(entry.changes),
})

const JANE = 'jane_tan@agency.gov.sg'
const ALI = 'ali_rahman@agency.gov.sg'

const q = {
  myinfoName: { _id: 'q1', title: 'Name (from Myinfo)' },
  myinfoNric: { _id: 'q2', title: 'NRIC (from Myinfo)' },
  org: { _id: 'q3', title: 'Organisation name' },
  type: {
    _id: 'q4',
    title: 'Type of project',
    options: ['Arts', 'Sports', 'Environment'],
  },
  about: { _id: 'q5', title: 'Project description' },
  bank: { _id: 'q6', title: 'Bank account number' },
  name: { _id: 'q7', title: 'Full name' },
  email: { _id: 'q8', title: 'Contact email' },
}

const v2 = [q.name, q.email, q.org, q.type, q.about, q.bank]
const v3 = [
  q.name,
  q.email,
  q.org,
  {
    ...q.type,
    title: 'Project category',
    description: 'Pick the closest match.',
    options: ['Arts', 'Heritage', 'Sports', 'Environment and sustainability'],
  },
  q.about,
  q.bank,
]

/** One form's history, newest first. */
export const mockVersionHistory: HistoryEntry[] = [
  {
    id: 'e10',
    kind: 'content',
    at: '2026-12-07T15:40:00+08:00',
    who: JANE,
    via: 'MCP',
    summary: 'Edited 3 fields and the Thank you page',
    otherChanges: ['Thank you page'],
    questions: [
      ...v3.slice(0, 2),
      { ...q.org, title: 'Organisation name (as registered with ACRA)' },
      v3[3],
      {
        ...q.about,
        title: 'Describe your project in 200 words or less',
        description: 'Tell us who it helps and how.',
      },
      q.bank,
      { _id: 'q9', title: 'Expected start date' },
    ],
  },
  {
    id: 'e9',
    kind: 'responses',
    at: '2026-12-07T11:02:00+08:00',
    who: ALI,
    summary: 'Downloaded 1,204 responses',
    details: ['As a CSV file', 'Responses from 1 Nov to 30 Nov 2026'],
  },
  settings({
    id: 'e8b',
    at: '2026-12-06T09:31:00+08:00',
    who: JANE,
    changes: [{ setting: 'status', from: 'Closed', to: 'Open' }],
  }),
  settings({
    id: 'e8',
    at: '2026-12-06T09:30:00+08:00',
    who: JANE,
    changes: [{ setting: 'submissionLimit', from: '1,000', to: '1,500' }],
  }),
  settings({
    id: 'e7',
    at: '2026-12-06T08:12:00+08:00',
    who: 'FormSG',
    changes: [{ setting: 'status', from: 'Open', to: 'Closed' }],
    reason: 'Reached its response limit',
  }),
  {
    id: 'e6',
    kind: 'content',
    at: '2026-12-05T17:20:00+08:00',
    who: ALI,
    summary: 'Restored the version from Thu, 3 Dec 2026, 02:15:00 PM',
    questions: v3,
  },
  {
    id: 'e5',
    kind: 'content',
    at: '2026-12-05T14:15:00+08:00',
    who: JANE,
    summary: "Removed 'Bank account number'",
    questions: v3.slice(0, 5),
  },
  // One MCP request can change several settings at once
  settings({
    id: 'e4b',
    at: '2026-12-04T11:00:00+08:00',
    who: JANE,
    via: 'MCP',
    changes: [
      {
        setting: 'closeAt',
        from: 'None',
        to: 'Thu, 31 Dec 2026, 11:59:00 PM',
      },
      {
        setting: 'inactiveMessage',
        from: 'None',
        to: 'Applications have closed. Thank you for your interest.',
      },
      { setting: 'isSaveDraftEnabled', from: 'Off', to: 'On' },
    ],
  }),
  {
    id: 'e4',
    kind: 'responses',
    at: '2026-12-04T10:30:00+08:00',
    who: ALI,
    summary: 'Opened 12 responses',
    details: ['One at a time on the Results page'],
  },
  {
    id: 'e3c',
    kind: 'content',
    at: '2026-12-04T09:00:00+08:00',
    who: JANE,
    summary: 'Edited the Thank you page',
    otherChanges: ['Thank you page'],
    questions: v3,
  },
  {
    id: 'e3b',
    kind: 'content',
    at: '2026-12-03T16:00:00+08:00',
    who: JANE,
    summary: 'Edited logic',
    otherChanges: ['Logic'],
    questions: v3,
  },
  {
    id: 'e3',
    kind: 'content',
    at: '2026-12-03T14:15:00+08:00',
    who: JANE,
    via: 'API',
    summary: "Edited 'Type of project'",
    questions: v3,
  },
  settings({
    id: 'e3a',
    at: '2026-12-03T09:00:00+08:00',
    who: JANE,
    // Secret: the values are never shown
    changes: [{ setting: 'payments_channel', from: '', to: '' }],
  }),
  // Edits by hand are one save each
  {
    id: 'e2e',
    kind: 'content',
    at: '2026-12-02T16:31:00+08:00',
    who: ALI,
    summary: "Moved 'Contact email'",
    questions: v2,
  },
  {
    id: 'e2d',
    kind: 'content',
    at: '2026-12-02T16:30:00+08:00',
    who: ALI,
    summary: "Added 'Contact email'",
    questions: [q.name, q.org, q.type, q.about, q.bank, q.email],
  },
  {
    id: 'e2c',
    kind: 'content',
    at: '2026-12-02T16:26:00+08:00',
    who: ALI,
    summary: "Added 'Full name'",
    questions: [q.name, q.org, q.type, q.about, q.bank],
  },
  {
    id: 'e2b',
    kind: 'content',
    at: '2026-12-02T16:21:00+08:00',
    who: ALI,
    summary: "Removed 'NRIC (from Myinfo)'",
    questions: [q.org, q.type, q.about, q.bank],
  },
  {
    id: 'e2a',
    kind: 'content',
    at: '2026-12-02T16:20:00+08:00',
    who: ALI,
    summary: "Removed 'Name (from Myinfo)'",
    questions: [q.myinfoNric, q.org, q.type, q.about, q.bank],
  },
  settings({
    id: 'e1c',
    at: '2026-12-02T09:00:00+08:00',
    who: JANE,
    changes: [{ setting: 'hasCaptcha', from: 'Off', to: 'On' }],
  }),
  {
    id: 'e1b',
    kind: 'collaborators',
    at: '2026-12-01T10:30:00+08:00',
    who: JANE,
    summary: 'Changed collaborators',
    details: [`Added ${ALI} as Editor`],
  },
  settings({
    id: 'e1a',
    at: '2026-12-01T10:20:00+08:00',
    who: JANE,
    changes: [{ setting: 'responseMode', from: 'Email', to: 'Storage' }],
  }),
  {
    id: 'e1',
    kind: 'content',
    at: '2026-12-01T10:12:00+08:00',
    who: JANE,
    via: 'MCP',
    summary: 'Created the form',
    questions: [q.myinfoName, q.myinfoNric, q.org, q.type, q.about, q.bank],
    // Restore brings Singpass login back too, so Myinfo questions don't block
    restoreBlockedReason:
      'This version is from before the form changed to Storage mode. You can view it but not restore it.',
  },
]

const session = {
  _id: 'x3',
  title: 'Preferred session',
  options: ['Morning', 'Afternoon'],
}
const formBeforeHistory = [
  { _id: 'x1', title: 'Full name' },
  { _id: 'x2', title: 'Contact number' },
  session,
]

/** A form made before History launched: its first change after launch also saves the form as it was. */
export const mockExistingFormHistory: HistoryEntry[] = [
  {
    id: 'x2',
    kind: 'content',
    at: '2026-12-08T09:15:00+08:00',
    who: JANE,
    summary: "Edited 'Preferred session'",
    questions: [
      ...formBeforeHistory.slice(0, 2),
      { ...session, options: ['Morning', 'Afternoon', 'Evening'] },
    ],
  },
  {
    id: 'x1',
    kind: 'content',
    at: '2026-12-08T09:15:00+08:00',
    who: 'FormSG',
    summary: 'Started keeping history',
    isHistoryStart: true,
    questions: formBeforeHistory,
  },
]
