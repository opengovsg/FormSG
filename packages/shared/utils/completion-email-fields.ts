/**
 * Email fields that get the MRF completion email. The single field always
 * holds the list's first entry, so trust the list only when they agree. If
 * not, the form predates the list or an older build changed the single field.
 */
export const getCompletionEmailFieldIds = ({
  stepOneEmailNotificationFieldId,
  stepOneEmailNotificationFieldIds,
}: {
  stepOneEmailNotificationFieldId?: string
  stepOneEmailNotificationFieldIds?: string[]
}): string[] => {
  if (
    stepOneEmailNotificationFieldIds?.length &&
    stepOneEmailNotificationFieldIds[0] === stepOneEmailNotificationFieldId
  ) {
    return stepOneEmailNotificationFieldIds
  }
  return stepOneEmailNotificationFieldId
    ? [stepOneEmailNotificationFieldId]
    : []
}
