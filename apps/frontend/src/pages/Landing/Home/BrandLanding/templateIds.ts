export type TemplateIds = Partial<
  Record<'leave' | 'particulars' | 'feedback', string>
>

// Add a form ID only after verifying the template and sign-in return in that environment.
export const verifiedTemplateIds: Record<string, TemplateIds | undefined> = {}
