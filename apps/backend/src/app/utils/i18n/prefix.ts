export enum ErrorPrefix {
  AdminForm = 'features.adminForm.backendErrors',
  Auth = 'features.login.backendErrors',
  PublicForm = 'features.publicForm.backendErrors',
  PublicFormPage = 'features.publicForm.errors',
  Submission = 'features.publicForm.backendErrors.submission',
  Verification = 'features.publicForm.backendErrors.verification',
}

export enum SuccessPrefix {
  AdminForm = 'features.adminForm.backendSuccess',
  PublicForm = 'features.publicForm.backendSuccess',
}

export function i18nKey(
  prefix: ErrorPrefix | SuccessPrefix,
  suffix: string,
): string {
  return `${prefix}.${suffix}`
}
