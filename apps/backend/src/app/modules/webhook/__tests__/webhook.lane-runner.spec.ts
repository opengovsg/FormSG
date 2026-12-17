import {
  LanePacer,
  pacerSettingsFor,
  pollerCountFor,
} from '../webhook.lane-runner'

const flush = async () => {
  for (let i = 0; i < 5; i += 1) await Promise.resolve()
}

describe('webhook.lane-runner', () => {
  describe('pacerSettingsFor', () => {
    it('spaces sends evenly at the lane rate', () => {
      const settings = pacerSettingsFor({
        name: 'plumber',
        hosts: ['plumber.gov.sg'],
        rps: 200,
        queueUrl: 'https://sqs/q',
      })
      expect(settings).toEqual({ minTimeMs: 5, maxConcurrent: 400 })
    })

    it('does not space sends for unlimited lanes', () => {
      const settings = pacerSettingsFor({
        name: 'default',
        hosts: ['*'],
        rps: null,
        queueUrl: 'https://sqs/q',
      })
      expect(settings).toEqual({ minTimeMs: 0, maxConcurrent: 200 })
    })
  })

  describe('pollerCountFor', () => {
    it('scales pollers with the rate and caps at 8', () => {
      const base = { name: 'l', hosts: ['*'], queueUrl: 'https://sqs/q' }
      expect(pollerCountFor({ ...base, rps: 5 })).toBe(2)
      expect(pollerCountFor({ ...base, rps: 200 })).toBe(3)
      expect(pollerCountFor({ ...base, rps: 5000 })).toBe(8)
      expect(pollerCountFor({ ...base, rps: null })).toBe(4)
    })
  })

  describe('LanePacer', () => {
    beforeEach(() => {
      jest.useFakeTimers()
      jest.setSystemTime(0)
    })
    afterEach(() => {
      jest.useRealTimers()
    })

    it('runs jobs no closer together than minTime', async () => {
      const pacer = new LanePacer({ minTimeMs: 100, maxConcurrent: 10 })
      const started: number[] = []
      const job = () => async () => {
        started.push(Date.now())
      }
      const all = Promise.all([
        pacer.schedule(job()),
        pacer.schedule(job()),
        pacer.schedule(job()),
      ])
      await flush()
      expect(started).toEqual([0])
      jest.advanceTimersByTime(100)
      await flush()
      expect(started).toEqual([0, 100])
      jest.advanceTimersByTime(100)
      await flush()
      expect(started).toEqual([0, 100, 200])
      await all
    })

    it('never has more than maxConcurrent jobs in flight', async () => {
      const pacer = new LanePacer({ minTimeMs: 0, maxConcurrent: 2 })
      const releases: (() => void)[] = []
      const job = () =>
        new Promise<void>((resolve) => {
          releases.push(resolve)
        })
      const all = Promise.all([
        pacer.schedule(job),
        pacer.schedule(job),
        pacer.schedule(job),
      ])
      await flush()
      expect(pacer.inFlight).toBe(2)
      expect(pacer.queued).toBe(1)
      releases[0]()
      await flush()
      expect(pacer.inFlight).toBe(2)
      expect(pacer.queued).toBe(0)
      releases[1]()
      releases[2]()
      await all
      expect(pacer.inFlight).toBe(0)
    })

    it('applies new settings to queued jobs', async () => {
      const pacer = new LanePacer({ minTimeMs: 1000, maxConcurrent: 10 })
      const started: number[] = []
      const job = () => async () => {
        started.push(Date.now())
      }
      const all = Promise.all([pacer.schedule(job()), pacer.schedule(job())])
      await flush()
      expect(started).toEqual([0])
      pacer.update({ minTimeMs: 10, maxConcurrent: 10 })
      jest.advanceTimersByTime(10)
      await flush()
      expect(started).toEqual([0, 10])
      await all
    })

    it('propagates job results and failures to the caller', async () => {
      const pacer = new LanePacer({ minTimeMs: 0, maxConcurrent: 1 })
      await expect(pacer.schedule(async () => 'ok')).resolves.toBe('ok')
      await expect(
        pacer.schedule(async () => {
          throw new Error('boom')
        }),
      ).rejects.toThrow('boom')
    })

    it('drain resolves once nothing is queued or running', async () => {
      const pacer = new LanePacer({ minTimeMs: 50, maxConcurrent: 1 })
      const done: string[] = []
      void pacer.schedule(async () => {
        done.push('a')
      })
      void pacer.schedule(async () => {
        done.push('b')
      })
      const drained = pacer.drain().then(() => done.push('drained'))
      await flush()
      jest.advanceTimersByTime(50)
      await flush()
      await drained
      expect(done).toEqual(['a', 'b', 'drained'])
    })
  })
})
