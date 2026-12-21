import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { FormArchiveStatus, FormResponseMode } from 'formsg-shared/types'
import mongoose from 'mongoose'

import getFormModel from 'src/app/models/form.server.model'

const Form = getFormModel(mongoose)
const ADMIN = new ObjectId()

const createForm = () =>
  Form.create({
    title: 'inactive form',
    admin: ADMIN,
    responseMode: FormResponseMode.Email,
    emails: ['a@example.com'],
  })

describe('archiveMetadata', () => {
  beforeAll(async () => {
    await dbHandler.connect()
    await dbHandler.insertFormCollectionReqs({ userId: ADMIN })
  })
  afterEach(async () => dbHandler.clearCollection(Form.collection.name))
  afterAll(async () => {
    await dbHandler.clearDatabase()
    await dbHandler.closeDatabase()
  })

  it('is absent on a new form and omitted from the stored document', async () => {
    const form = await createForm()

    expect(form.archiveMetadata).toBeUndefined()
    const raw = await Form.collection.findOne({ _id: form._id })
    expect('archiveMetadata' in (raw ?? {})).toBe(false)
  })

  it('round-trips a pending state and exposes it on the dashboard view', async () => {
    const form = await createForm()
    const lastModifiedAt = new Date('2026-12-21T00:00:00Z')
    await Form.collection.updateOne(
      { _id: form._id },
      {
        $set: {
          archiveMetadata: {
            status: FormArchiveStatus.Pending,
            lastModifiedAt,
          },
        },
      },
    )

    const hydrated = await Form.findById(form._id).populate('admin')
    expect(hydrated?.archiveMetadata?.status).toBe(FormArchiveStatus.Pending)
    expect(hydrated?.archiveMetadata?.lastModifiedAt).toEqual(lastModifiedAt)

    const view = hydrated?.getDashboardView(hydrated.admin as never)
    expect(view?.archiveMetadata?.status).toBe(FormArchiveStatus.Pending)
  })

  it('rejects an unknown archive status', async () => {
    const form = await createForm()
    form.set('archiveMetadata', { status: 'NOPE', lastModifiedAt: new Date() })

    await expect(form.save()).rejects.toThrow(mongoose.Error.ValidationError)
  })

  describe('clearArchive', () => {
    it('removes the archive metadata from the document', async () => {
      const form = await createForm()
      form.set('archiveMetadata', {
        status: FormArchiveStatus.Pending,
        lastModifiedAt: new Date(),
      })
      await form.save()

      const restored = await form.clearArchive()

      expect(restored.archiveMetadata).toBeUndefined()
      const raw = await Form.collection.findOne({ _id: form._id })
      expect('archiveMetadata' in (raw ?? {})).toBe(false)
    })

    it('is a no-op on an active form', async () => {
      const form = await createForm()
      const saveSpy = jest.spyOn(form, 'save')

      const result = await form.clearArchive()

      expect(result).toBe(form)
      expect(saveSpy).not.toHaveBeenCalled()
    })
  })
})
