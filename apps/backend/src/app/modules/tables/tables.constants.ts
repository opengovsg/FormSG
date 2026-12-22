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
