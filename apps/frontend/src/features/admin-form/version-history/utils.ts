import { formatInTimeZone } from 'date-fns-tz'

import { HistoryEntry } from './mockVersionHistory'

const SGT = 'Asia/Singapore'

/** e.g. "Tue, 1 Dec 2026, 10:44:20 AM", everywhere in History. Same as the workflow actions activity log */
export const formatFullTime = (at: string) =>
  formatInTimeZone(at, SGT, 'EEE, d MMM yyyy, hh:mm:ss a')

/** e.g. "jane_tan@agency.gov.sg via MCP" */
export const whoLabel = ({ who, via }: HistoryEntry) =>
  via ? `${who} via ${via}` : who
