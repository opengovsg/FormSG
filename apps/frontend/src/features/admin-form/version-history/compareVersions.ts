export interface DiffSegment {
  text: string
  change?: 'added' | 'removed'
}

const tokenize = (text: string) => text.split(/(\s+)/).filter(Boolean)

/** lcs[i][j] = length of the longest common run of a[i..] and b[j..] */
const commonRunLengths = (a: string[], b: string[]) => {
  const lcs = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  )
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] =
        a[i] === b[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }
  return lcs
}

/** Word-by-word comparison: removed words come before the words that replace them. */
export const diffWords = (before: string, after: string): DiffSegment[] => {
  const a = tokenize(before)
  const b = tokenize(after)
  const lcs = commonRunLengths(a, b)

  const segments: DiffSegment[] = []
  const push = (text: string, change?: DiffSegment['change']) => {
    const last = segments[segments.length - 1]
    if (last && last.change === change) last.text += text
    else segments.push(change ? { text, change } : { text })
  }
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push(a[i++])
      j++
    } else if (
      j >= b.length ||
      (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])
    ) {
      push(a[i++], 'removed')
    } else {
      push(b[j++], 'added')
    }
  }
  return joinChangesAcrossSpaces(segments)
}

/**
 * A lone shared space between changes isn't worth showing as unchanged:
 * "~~Project~~Describe ~~description~~your project" reads worse than
 * "~~Project description~~Describe your project".
 */
const joinChangesAcrossSpaces = (segments: DiffSegment[]): DiffSegment[] => {
  const result: DiffSegment[] = []
  let i = 0
  while (i < segments.length) {
    if (!segments[i].change) {
      result.push(segments[i++])
      continue
    }
    let removed = ''
    let added = ''
    while (
      i < segments.length &&
      (segments[i].change ||
        (!segments[i].text.trim() && segments[i + 1]?.change))
    ) {
      const { text, change } = segments[i++]
      if (change !== 'added') removed += text
      if (change !== 'removed') added += text
    }
    if (removed.trim()) result.push({ text: removed, change: 'removed' })
    if (added.trim()) result.push({ text: added, change: 'added' })
  }
  return result
}

export interface VersionQuestion {
  _id: string
  title: string
  description?: string
  options?: string[]
}

export interface QuestionRow {
  status: 'unchanged' | 'edited' | 'moved' | 'added' | 'removed'
  question: VersionQuestion
  before?: VersionQuestion
}

const isSameQuestion = (a: VersionQuestion, b: VersionQuestion) =>
  a.title === b.title &&
  (a.description ?? '') === (b.description ?? '') &&
  (a.options ?? []).join('\n') === (b.options ?? []).join('\n')

/** Ids found in both lists that kept their order. Any other shared id was moved. */
const keptInOrder = (a: string[], b: string[]) => {
  const lcs = commonRunLengths(a, b)
  const kept = new Set<string>()
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      kept.add(a[i++])
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++
    else j++
  }
  return kept
}

/** Questions of the newer version in order, with removed ones left where they were. */
export const compareQuestions = (
  before: VersionQuestion[],
  after: VersionQuestion[],
): QuestionRow[] => {
  const beforeById = new Map(before.map((q) => [q._id, q]))
  const kept = keptInOrder(
    before.map((q) => q._id),
    after.map((q) => q._id),
  )
  const rows: QuestionRow[] = after.map((question) => {
    const prev = beforeById.get(question._id)
    if (!prev) return { status: 'added', question }
    // An edit shows the words that changed, so it wins over a move
    if (!isSameQuestion(prev, question)) {
      return { status: 'edited', question, before: prev }
    }
    const status = kept.has(question._id) ? 'unchanged' : 'moved'
    return { status, question, before: prev }
  })

  const afterIds = new Set(after.map((q) => q._id))
  let anchor = -1
  before.forEach((question) => {
    if (afterIds.has(question._id)) {
      anchor = rows.findIndex((r) => r.question._id === question._id)
    } else {
      rows.splice(++anchor, 0, { status: 'removed', question })
    }
  })
  return rows
}
