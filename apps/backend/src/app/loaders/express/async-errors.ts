import { ErrorRequestHandler, NextFunction, RequestHandler } from 'express'
import Layer from 'express/lib/router/layer'

const forwardRejection = (result: unknown, next: NextFunction) => {
  if (result instanceof Promise) {
    result.then(undefined, (error: unknown) =>
      next(error || new Error('Rejected promise')),
    )
  }
}

export const forwardAsyncRejections = () => {
  Layer.prototype.handle_request = function (req, res, next) {
    const fn = this.handle as RequestHandler
    if (fn.length > 3) {
      return next()
    }
    let result: unknown
    try {
      result = fn(req, res, next)
    } catch (err) {
      return next(err)
    }
    forwardRejection(result, next)
  }

  Layer.prototype.handle_error = function (error, req, res, next) {
    const fn = this.handle as ErrorRequestHandler
    if (fn.length !== 4) {
      return next(error)
    }
    let result: unknown
    try {
      result = fn(error, req, res, next)
    } catch (err) {
      return next(err)
    }
    forwardRejection(result, next)
  }
}
