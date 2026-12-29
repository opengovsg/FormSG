import NodeCache from 'node-cache'

import { IPopulatedForm } from '../../../types'

const HOT_FORM_TTL_SECONDS = 30

const cache = new NodeCache({ stdTTL: HOT_FORM_TTL_SECONDS, useClones: false })

export const get = (formId: string): IPopulatedForm | undefined =>
  cache.get<IPopulatedForm>(formId)

export const setIfHot = (form: IPopulatedForm): IPopulatedForm => {
  if (form.shouldCache) cache.set(String(form._id), form)
  return form
}

export const evict = (formId: string): void => {
  cache.del(formId)
}

export const clear = (): void => {
  cache.flushAll()
}
