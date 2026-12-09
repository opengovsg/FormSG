const MARKER_PREFIX = '<!-- formsg-ai-review'
const BOT_LOGIN = 'github-actions[bot]'

const VERDICTS = {
  green: '🟢 Approval recommended',
  yellow: '🟡 Approve with caution',
  red: '🔴 Approval not recommended',
  unavailable: '⚪ Review unavailable',
}

function buildMarker({ sha, verdict, complexity, head }) {
  return `${MARKER_PREFIX} sha=${sha} verdict=${verdict} complexity=${complexity} head=${head} -->`
}

function parseMarker(body) {
  const match = body?.match(/<!-- formsg-ai-review\s+([^>]*?)\s*-->/)
  if (!match) return null
  const fields = {}
  for (const pair of match[1].split(/\s+/)) {
    const eq = pair.indexOf('=')
    if (eq > 0) fields[pair.slice(0, eq)] = pair.slice(eq + 1)
  }
  return fields
}

function findReviewComment(comments) {
  return (comments || []).find(
    (c) => c.user?.login === BOT_LOGIN && c.body?.includes(MARKER_PREFIX),
  )
}

function computeVerdict(review, complexity, { partial = false } = {}) {
  const text = (review || '').replace(/^##\s+AI code review\s*\n+/i, '').trim()
  if (!text) return { key: 'unavailable', text }

  const hasP0 = /^###\s+P0\b/m.test(text)
  const hasP1 = /^###\s+P1\b/m.test(text)
  const isLarge = complexity === 'large'

  let key = 'green'
  if (hasP0) key = 'red'
  else if (hasP1 || isLarge || partial) key = 'yellow'

  let note = ''
  if (!hasP0 && !hasP1) {
    if (partial)
      note =
        '_Partial review: an agent failed, so its lane went unchecked. Re-run, or get a human reviewer._'
    else if (isLarge)
      note =
        '_Large change: no blocking findings, but it still needs a careful human review._'
  }

  return { key, text, note }
}

function renderComment({ marker, verdict, runUrl }) {
  if (verdict.key === 'unavailable') {
    return `${marker}\n## ${VERDICTS.unavailable}\n\nThe synthesis step produced no output. See the [run log](${runUrl}).`
  }
  const note = verdict.note ? `\n\n${verdict.note}` : ''
  return `${marker}\n## ${VERDICTS[verdict.key]}${note}\n\n${verdict.text}`
}

module.exports = {
  MARKER_PREFIX,
  BOT_LOGIN,
  VERDICTS,
  buildMarker,
  parseMarker,
  findReviewComment,
  computeVerdict,
  renderComment,
}
