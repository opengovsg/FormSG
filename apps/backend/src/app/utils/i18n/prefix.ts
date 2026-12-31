export enum ErrorPrefix {
  AdminForm = 'features.adminForm.backendErrors',
  Auth = 'features.login.backendErrors',
  Common = 'features.common.errors',
  PublicForm = 'features.publicForm.backendErrors',
  PublicFormPage = 'features.publicForm.errors',
  Submission = 'features.publicForm.backendErrors.submission',
  User = 'features.user.backendErrors',
  Verification = 'features.publicForm.backendErrors.verification',
  Workspace = 'features.workspace.backendErrors',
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
