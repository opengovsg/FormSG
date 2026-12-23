import { DropdownFieldBase } from './field'
import { DateString } from './generic'

/** What everyone who can edit a form may know of its connection to Tables. */
export type TablesConnectionDto = (
  | { status: 'none' }
  | {
      status: 'connected'
      connectionId: string
      databaseName: string
      connectedBy: string
      connectedAt: DateString
    }
  | {
      status: 'disconnected'
      databaseName: string
      disconnectedAt: DateString
      /** False while Tables may still show the form as connected. */
      isTablesTold: boolean
    }
) & {
  /** Responses of a form that takes payments are not sent to Tables. */
  takesPayments: boolean
  /** Where to connect the form. Missing if this user or form cannot. */
  connectUrl?: string
}

type NamedInTables = { id: string; name: string }

/** A table that this user can edit, in the database of that name. */
export type TablesTableDto = NamedInTables & {
  databaseName: string
  /** The responses of this form go to it, so they can update its rows. */
  getsResponses?: true
}

/** The type is one of Tables, such as `text`. */
export type TablesColumnDto = NamedInTables & { type: string }

/** Whether a response adds a row, or updates the row of who submitted it. */
export type TablesOnSubmit = 'add' | 'update'

/** Which answers a form starts with, for a respondent whose NRIC matches. */
export type TablesPrefillChoice = {
  tableId: string
  /** The column that holds the NRIC of each person. */
  matchColumnId: string
  fields: { questionId: string; columnId: string }[]
  /** `add` if left out. */
  onSubmit?: TablesOnSubmit
}

/** What someone who can edit a form may know of its prefill. */
export type TablesPrefillDto = {
  /** Whether respondents log in to this form with Singpass. */
  usesSingpass: boolean
  /** Whether this user can use Tables at all. */
  canSetUp: boolean
  /** Whether a response of this form can update a row in any table. */
  canUpdateRows: boolean
  prefill?: {
    prefillId: string
    setUpBy: string
    setUpAt: DateString
    /**
     * Why the form opens blank for everyone.
     * - `access`: the person who set it up cannot edit the form or the database
     *   any more
     * - `matchColumn`: the column was deleted or is not text any more
     * - `missing`: Tables does not know it
     * - `unknown`: Tables does not answer
     */
    problem?: 'access' | 'matchColumn' | 'missing' | 'unknown'
    onSubmit: TablesOnSubmit
    /**
     * Responses should update rows, but cannot, as they do not go to the table
     * any more. They add rows where they go.
     */
    hasUpdateProblem?: true
    /** Only for someone who can edit the database. */
    details?: {
      table: TablesTableDto
      /** Missing once it is deleted. */
      matchColumn?: NamedInTables
      fields: { questionId: string; column: NamedInTables }[]
    }
  }
}

/**
 * Why a dropdown keeps the list that it has.
 * - `empty`: the column has no values
 * - `tooMany`, `tooLong`: it has more options, or longer ones, than allowed
 * - `personal`: a value looks like an NRIC, an email or a phone number
 * - `access`: the person who set it up cannot edit the form or the database
 *   any more
 * - `column`: the column was deleted
 * - `missing`: Tables does not know it
 * - `unknown`: Tables does not answer
 */
export type TablesDropdownProblem =
  | 'empty'
  | 'tooMany'
  | 'tooLong'
  | 'personal'
  | 'access'
  | 'column'
  | 'missing'
  | 'unknown'

/** The column whose values become the options of a dropdown. */
export type TablesDropdownChoice = {
  tableId: string
  columnId: string
  /** This person was told that anyone who can open the form sees the values. */
  acceptsPublic: true
  /** The same, for values that look like personal data. */
  acceptsPersonal?: true
}

/** What someone who can edit a form may know of where its options come from. */
export type TablesDropdownDto = {
  /** Whether this user can use Tables at all. */
  canSetUp: boolean
  /** Its options decide who gets the next step, so they cannot come from Tables. */
  isUsedForRouting: boolean
  /** The list that is saved now, which an open editor may not have yet. */
  field: Pick<DropdownFieldBase, 'fieldOptions' | 'fieldOptionsTranslations'>
  source?: {
    sourceId: string
    setUpBy: string
    setUpAt: DateString
    refreshedAt: DateString
    problem?: TablesDropdownProblem
    /** Options that the form's logic waits for and that are not in the list. */
    missingInLogic: string[]
    /** Only for someone who can edit the database. */
    details?: {
      table: TablesTableDto
      /** Missing once it is deleted. */
      column?: NamedInTables
    }
  }
}

/**
 * Answers from Tables by the ID of the question, as the respondent would have
 * given them. A date is written as DD/MM/YYYY. They are not verified.
 */
export type TablesPrefilledAnswers = Record<string, string | string[]>

/**
 * What Tables is given a respondent's NRIC for, once they log in.
 * - `fill`: to find their row and fill in answers from it
 * - `update`: the same, and then to update that row with their response
 * - `unknown`: maybe for any of this, as it could not be read
 */
export type TablesNricUse = 'fill' | 'update' | 'unknown'

/** Which questions Tables filled in. Only the server can make or read it. */
export type TablesPrefillRecord = {
  record: string
  /**
   * Stands for this person in this prefill, and says nothing else. A draft that
   * someone else left in the same browser has another.
   */
  person: string
}

/**
 * What the browser gives back with a response, so that an answer that the
 * respondent removed can be told from one that they never saw.
 */
export type TablesFilledIn = {
  /** As the server gave it with the answers. */
  record: string
  /** The questions in which the respondent saw an answer from Tables. */
  questionIds: string[]
}
