const { test, describe } = require('node:test')
const assert = require('node:assert/strict')

const {
  buildMarker,
  parseMarker,
  findReviewComment,
  computeVerdict,
  renderComment,
} = require('./review-comment')

const HEAD = 'a'.repeat(40)
const section = (s) => `**Complexity:** x\n\n${s}\n\n---\n<sub>footer</sub>`

describe('computeVerdict', () => {
  const cases = [
    ['no findings, medium', section('No findings.'), 'medium', 'green'],
    ['P2 only stays green', section('### P2\n\n- x'), 'medium', 'green'],
    ['any P1 is yellow', section('### P1\n\n- x'), 'medium', 'yellow'],
    [
      'any P0 is red',
      section('### P0\n\n- x\n\n### P1\n\n- y'),
      'medium',
      'red',
    ],
    [
      'large with no findings caps at yellow',
      section('No findings.'),
      'large',
      'yellow',
    ],
    ['large with a P0 is red', section('### P0\n\n- x'), 'large', 'red'],
    [
      'P0 in prose is not a section',
      section('No findings. A P0 would be bad.'),
      'medium',
      'green',
    ],
    ['empty output is unavailable', '', 'medium', 'unavailable'],
    ['whitespace output is unavailable', '  \n ', 'medium', 'unavailable'],
  ]
  for (const [name, review, complexity, expected] of cases) {
    test(name, () =>
      assert.equal(computeVerdict(review, complexity).key, expected),
    )
  }

  test('strips a heading the model added anyway', () => {
    const v = computeVerdict(
      '## AI code review\n\n' + section('No findings.'),
      'medium',
    )
    assert.equal(v.key, 'green')
    assert.ok(!v.text.includes('AI code review'))
  })

  test('a partial review caps green at yellow', () => {
    const v = computeVerdict(section('No findings.'), 'medium', {
      partial: true,
    })
    assert.equal(v.key, 'yellow')
    assert.match(v.note, /Partial review/)
  })

  test('a partial review does not soften a red', () => {
    assert.equal(
      computeVerdict(section('### P0\n\n- x'), 'medium', { partial: true }).key,
      'red',
    )
  })

  test('only the large-and-clean case carries the human-review note', () => {
    assert.ok(computeVerdict(section('No findings.'), 'large').note)
    assert.equal(computeVerdict(section('### P1\n\n- x'), 'large').note, '')
    assert.equal(computeVerdict(section('No findings.'), 'medium').note, '')
  })
})

describe('marker', () => {
  test('round-trips every field', () => {
    const fields = {
      sha: 'abc123',
      verdict: 'green',
      complexity: 'medium',
      head: HEAD,
    }
    assert.deepEqual(parseMarker(`${buildMarker(fields)}\n## heading`), fields)
  })

  test('returns null when there is no marker', () => {
    assert.equal(parseMarker('## some other comment'), null)
    assert.equal(parseMarker(undefined), null)
  })

  test('renderComment puts the marker first and the verdict as an H2', () => {
    const marker = buildMarker({
      sha: 's',
      verdict: 'red',
      complexity: 'medium',
      head: HEAD,
    })
    const body = renderComment({
      marker,
      verdict: computeVerdict(section('### P0\n\n- x'), 'medium'),
    })
    assert.ok(body.startsWith(`${marker}\n## 🔴 Approval not recommended`))
  })

  test('renderComment points an unavailable review at the run log', () => {
    const marker = buildMarker({
      sha: 's',
      verdict: 'unavailable',
      complexity: 'medium',
      head: HEAD,
    })
    const body = renderComment({
      marker,
      verdict: computeVerdict('', 'medium'),
      runUrl: 'https://run',
    })
    assert.match(body, /⚪ Review unavailable/)
    assert.match(body, /\(https:\/\/run\)/)
  })
})

describe('findReviewComment', () => {
  const marker = buildMarker({
    sha: 's',
    verdict: 'green',
    complexity: 'medium',
    head: HEAD,
  })
  const bot = {
    user: { login: 'github-actions[bot]' },
    body: `${marker}\n## 🟢`,
  }

  test('finds the bot comment carrying the marker', () => {
    assert.equal(
      findReviewComment([{ user: { login: 'x' }, body: 'hi' }, bot]),
      bot,
    )
  })

  test('ignores a marker posted by anyone else', () => {
    const spoof = { user: { login: 'someone' }, body: `${marker}\n## 🟢` }
    assert.equal(findReviewComment([spoof]), undefined)
    assert.equal(findReviewComment([spoof, bot]), bot)
  })

  test('ignores bot comments without the marker', () => {
    assert.equal(
      findReviewComment([
        { user: { login: 'github-actions[bot]' }, body: 'deploy' },
      ]),
      undefined,
    )
  })

  test('handles no comments', () => {
    assert.equal(findReviewComment(undefined), undefined)
    assert.equal(findReviewComment([]), undefined)
  })
})
