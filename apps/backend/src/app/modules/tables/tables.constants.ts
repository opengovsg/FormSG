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
