import { describe, expect, it } from 'vitest'

import { chooseQuestion, easeTask, singaporeQuarter } from './feedbackQuestion'

describe('admin feedback question', () => {
  it('changes quarter at midnight Singapore time', () => {
    expect(singaporeQuarter(Date.parse('2027-01-01T00:00:00+08:00'))).toBe(
      singaporeQuarter(Date.parse('2026-12-31T23:59:59+08:00')) + 1,
    )
  })

  it('allocates both questions and uses ease for every later eligible prompt', () => {
    const quarter = 8104
    const firstQuestions = Array.from({ length: 1000 }, (_, id) =>
      chooseQuestion(String(id), quarter),
    )
    const satisfactionCount = firstQuestions.filter(
      (question) => question === 'csat',
    ).length
    expect(satisfactionCount).toBeGreaterThan(170)
    expect(satisfactionCount).toBeLessThan(230)
    firstQuestions.forEach((question, id) => {
      expect(chooseQuestion(String(id), quarter, quarter - 1)).toBe(question)
      expect(chooseQuestion(String(id), quarter, quarter)).toBe('easeOfUse')
    })
  })

  it('groups both response download triggers under one task', () => {
    expect(easeTask['download-v1']).toBe(easeTask['download-v2'])
    expect(new Set(Object.values(easeTask)).size).toBe(4)
  })
})
