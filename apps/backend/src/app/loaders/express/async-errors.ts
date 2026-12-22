import { NextFunction } from 'express'
import Layer from 'express/lib/router/layer'

const FORWARDS_REJECTIONS = Symbol('forwardsRejections')

type Marked<F> = F & { [FORWARDS_REJECTIONS]?: true }
type Handler = Marked<(...args: unknown[]) => unknown>
type Dispatch = Marked<(this: Layer, ...args: unknown[]) => unknown>

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function'

const withRejectionForwarding = (handle: Handler): Handler => {
  if (handle[FORWARDS_REJECTIONS]) {
    return handle
  }
  const forwarding: Handler = function (this: unknown, ...args: unknown[]) {
    const result = handle.apply(this, args)
    if (isThenable(result)) {
      const next = args[args.length - 1] as NextFunction
      Promise.resolve(result).then(undefined, (error: unknown) =>
        next(error || new Error('Rejected promise')),
      )
    }
    return result
  }
  Object.defineProperties(forwarding, {
    length: { value: handle.length },
    name: { value: handle.name },
  })
  forwarding[FORWARDS_REJECTIONS] = true
  return forwarding
}

const withForwardingHandle = (dispatch: Dispatch): Dispatch => {
  const forwarding: Dispatch = function (this: Layer, ...args: unknown[]) {
    this.handle = withRejectionForwarding(
      this.handle as Handler,
    ) as Layer['handle']
    return dispatch.apply(this, args)
  }
  forwarding[FORWARDS_REJECTIONS] = true
  return forwarding
}

export const forwardAsyncRejections = () => {
  const { prototype } = Layer
  if ((prototype.handle_request as Dispatch)[FORWARDS_REJECTIONS]) {
    return
  }
  prototype.handle_request = withForwardingHandle(
    prototype.handle_request as Dispatch,
  ) as Layer['handle_request']
  prototype.handle_error = withForwardingHandle(
    prototype.handle_error as Dispatch,
  ) as Layer['handle_error']
}
