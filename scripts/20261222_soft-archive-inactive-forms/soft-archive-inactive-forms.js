// Soft-archive forms with no submission for over a year.
//
// Sets `archiveMetadata: { status: 'PENDING', lastModifiedAt }` on each
// matching form. `status` is untouched. Dry run by default.
//
//   mongosh "$URI" --file scripts/20261222_soft-archive-inactive-forms/soft-archive-inactive-forms.js
//
// Environment:
//   MODE                      flag (default) | revert | reconcile
//   DRY_RUN                   1 (default) prints and writes the CSV, writes nothing to the database
//   CUTOFF_DAYS               365 (default)
//   INCLUDE_NEVER_SUBMITTED   0 (default). 1 also flags forms created before the cutoff with no submission at all
//   LIMIT                     stop after this many candidates (0 = all)
//   OUT                       CSV path (default ./soft-archive-<mode>-<timestamp>.csv)
//   REVERT_FROM / REVERT_TO   ISO datetimes; revert only unsets forms whose archiveMetadata.lastModifiedAt is in this window
//
// Modes:
//   flag       candidates = active forms (PUBLIC or PRIVATE, no archiveMetadata) created before the cutoff whose newest
//              submission is older than the cutoff. Sets PENDING.
//   reconcile  PENDING forms that received a submission after archiveMetadata.lastModifiedAt. Unsets archiveMetadata.
//   revert     PENDING forms flagged inside [REVERT_FROM, REVERT_TO]. Unsets archiveMetadata.
//
// Flag mode reads the newest submission per form in one covered pass over the
// { form, submissionType, created: -1 } index. Reconcile uses one lookup per submission type per PENDING form.

const fs = require('fs')

const MODE = process.env.MODE || 'flag'
const DRY_RUN = (process.env.DRY_RUN ?? '1') !== '0'
const CUTOFF_DAYS = Number(process.env.CUTOFF_DAYS || 365)
const INCLUDE_NEVER_SUBMITTED = process.env.INCLUDE_NEVER_SUBMITTED === '1'
const LIMIT = Number(process.env.LIMIT || 0)
const BATCH_SLEEP_MS = Number(process.env.BATCH_SLEEP_MS || 50)
const now = new Date()
const cutoff = new Date(now.getTime() - CUTOFF_DAYS * 24 * 3600 * 1000)
const stamp = now.toISOString().replace(/[:.]/g, '-')
const OUT = process.env.OUT || `./soft-archive-${MODE}-${stamp}.csv`

const SUBMISSION_TYPES = ['encryptSubmission', 'emailSubmission', 'multirespondentSubmission']
const INDEX_HINT = { form: 1, submissionType: 1, created: -1 }

const log = (m) => print(`[${new Date().toISOString()}] ${m}`)
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

// One covered index scan: newest submission per form, for every form at once.
const newestSubmissionMap = () => {
  const map = new Map()
  let groups = 0
  db.submissions
    .aggregate(
      [
        { $match: { form: { $gte: ObjectId('000000000000000000000000') } } },
        { $project: { _id: 0, form: 1, submissionType: 1, created: 1 } },
        { $group: { _id: '$form', newest: { $max: '$created' } } },
      ],
      { hint: INDEX_HINT, allowDiskUse: true, maxTimeMS: 6 * 3600 * 1000 },
    )
    .forEach((d) => {
      groups += 1
      map.set(String(d._id), d.newest)
    })
  log(`newest submission known for ${groups} forms`)
  return map
}

const newestSubmission = (formId) => {
  let newest = null
  let total = 0
  for (const type of SUBMISSION_TYPES) {
    const doc = db.submissions
      .find({ form: formId, submissionType: type }, { created: 1 })
      .sort({ created: -1 })
      .limit(1)
      .hint(INDEX_HINT)
      .toArray()[0]
    if (doc) {
      total += 1
      if (!newest || doc.created > newest) newest = doc.created
    }
  }
  return { newest, hasAny: total > 0 }
}

const adminEmail = (() => {
  const cache = new Map()
  return (adminId) => {
    const k = String(adminId)
    if (!cache.has(k)) {
      const u = db.users.findOne({ _id: adminId }, { email: 1 })
      cache.set(k, u ? u.email : '')
    }
    return cache.get(k)
  }
})()

log(`mode=${MODE} dryRun=${DRY_RUN} cutoff=${cutoff.toISOString()} includeNeverSubmitted=${INCLUDE_NEVER_SUBMITTED} limit=${LIMIT || 'none'}`)
const out = fs.createWriteStream(OUT)
out.write('formId,title,status,responseMode,adminEmail,created,newestSubmission,flaggedAt,action\n')

let scanned = 0
let acted = 0
const byStatus = {}

const writeRow = (f, newest, action) => {
  out.write(
    [
      f._id,
      f.title,
      f.status,
      f.responseMode,
      adminEmail(f.admin),
      f.created ? f.created.toISOString() : '',
      newest ? newest.toISOString() : '',
      f.archiveMetadata ? f.archiveMetadata.lastModifiedAt.toISOString() : '',
      action,
    ]
      .map(csvCell)
      .join(',') + '\n',
  )
  byStatus[f.status] = (byStatus[f.status] || 0) + 1
}

if (MODE === 'flag') {
  const newestByForm = newestSubmissionMap()
  const cursor = db.forms
    .find(
      { status: { $in: ['PUBLIC', 'PRIVATE'] }, archiveMetadata: { $exists: false }, created: { $lt: cutoff } },
      { title: 1, status: 1, responseMode: 1, admin: 1, created: 1 },
    )
    .sort({ _id: 1 })
    .batchSize(1000)
  while (cursor.hasNext()) {
    const f = cursor.next()
    scanned += 1
    const newest = newestByForm.get(String(f._id)) ?? null
    const inactive = newest ? newest < cutoff : INCLUDE_NEVER_SUBMITTED
    if (!inactive) continue
    acted += 1
    writeRow(f, newest, DRY_RUN ? 'would-flag' : 'flagged')
    if (!DRY_RUN) {
      db.forms.updateOne(
        { _id: f._id, archiveMetadata: { $exists: false } },
        { $set: { archiveMetadata: { status: 'PENDING', lastModifiedAt: now } } },
      )
      if (acted % 500 === 0) sleep(BATCH_SLEEP_MS)
    }
    if (scanned % 10000 === 0) log(`scanned ${scanned}, matched ${acted}`)
    if (LIMIT && acted >= LIMIT) break
  }
} else if (MODE === 'reconcile') {
  const cursor = db.forms
    .find({ 'archiveMetadata.status': 'PENDING' }, { title: 1, status: 1, responseMode: 1, admin: 1, created: 1, archiveMetadata: 1 })
    .batchSize(1000)
  while (cursor.hasNext()) {
    const f = cursor.next()
    scanned += 1
    const { newest } = newestSubmission(f._id)
    if (!newest || newest <= f.archiveMetadata.lastModifiedAt) continue
    acted += 1
    writeRow(f, newest, DRY_RUN ? 'would-unflag' : 'unflagged')
    if (!DRY_RUN) {
      db.forms.updateOne({ _id: f._id, 'archiveMetadata.status': 'PENDING' }, { $unset: { archiveMetadata: '' } })
    }
    if (LIMIT && acted >= LIMIT) break
  }
} else if (MODE === 'revert') {
  if (!process.env.REVERT_FROM || !process.env.REVERT_TO) throw new Error('REVERT_FROM and REVERT_TO are required')
  const window = { $gte: new Date(process.env.REVERT_FROM), $lte: new Date(process.env.REVERT_TO) }
  const cursor = db.forms
    .find(
      { 'archiveMetadata.status': 'PENDING', 'archiveMetadata.lastModifiedAt': window },
      { title: 1, status: 1, responseMode: 1, admin: 1, created: 1, archiveMetadata: 1 },
    )
    .batchSize(1000)
  while (cursor.hasNext()) {
    const f = cursor.next()
    scanned += 1
    acted += 1
    writeRow(f, null, DRY_RUN ? 'would-revert' : 'reverted')
    if (!DRY_RUN) {
      db.forms.updateOne({ _id: f._id, 'archiveMetadata.status': 'PENDING' }, { $unset: { archiveMetadata: '' } })
    }
    if (LIMIT && acted >= LIMIT) break
  }
} else {
  throw new Error(`Unknown MODE ${MODE}`)
}

out.end()
log(`done: scanned ${scanned}, ${DRY_RUN ? 'would act on' : 'acted on'} ${acted}, by status ${JSON.stringify(byStatus)}, csv ${OUT}`)
