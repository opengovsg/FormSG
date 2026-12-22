export const TABLES_DELIVERY_VERSION = 1

/** How long Tables may take to answer before a delivery counts as not sent. */
export const TABLES_DELIVERY_TIMEOUT_MS = 10 * 1000

/** The same for a request that someone waits for. */
export const TABLES_NOTICE_TIMEOUT_MS = 3 * 1000

/**
 * A delivery that is still being sent after this long never finished. Well over
 * the time that Tables may take, to leave time for saving the outcome.
 */
export const TABLES_STUCK_AFTER_MS = 60 * 1000

/** Setting up a prefill of a large table takes Tables some seconds. */
export const TABLES_PREFILL_SAVE_TIMEOUT_MS = 20 * 1000

/** How long a respondent may wait for answers before the form opens blank. */
export const TABLES_LOOKUP_TIMEOUT_MS = 1500

/** Lookups in a minute, on each server. After these the form opens blank. */
export const TABLES_LOOKUPS_PER_RESPONDENT = 20
export const TABLES_LOOKUPS_PER_FORM = 600

/**
 * How long a dropdown keeps its list before Tables is asked again. It also
 * passes after a failure, so that one is not repeated for everyone.
 */
export const TABLES_REFRESH_INTERVAL_MS = 3 * 60 * 1000

/**
 * How long someone who opens a form waits for a new list. After that they get
 * the last one, and the refresh goes on for whoever comes next.
 */
export const TABLES_REFRESH_WAIT_MS = 1500

/** Tables reads a whole column, which takes some seconds in a large table. */
export const TABLES_LIST_TIMEOUT_MS = 20 * 1000

/** How long a removed option is accepted from someone who has the form open. */
export const TABLES_REMOVED_ACCEPTED_MS = 24 * 60 * 60 * 1000

/** What Tables sends at most. */
export const TABLES_MAX_OPTIONS = 500
export const TABLES_MAX_OPTION_LENGTH = 200

/** Removed options that are remembered for each dropdown, the newest first. */
export const TABLES_MAX_REMOVED = 5000
