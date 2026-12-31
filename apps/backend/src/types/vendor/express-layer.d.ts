declare module 'express/lib/router/layer' {
  import {
    ErrorRequestHandler,
    NextFunction,
    Request,
    RequestHandler,
    Response,
  } from 'express'

  class Layer {
    handle: RequestHandler | ErrorRequestHandler
    handle_request(req: Request, res: Response, next: NextFunction): void
    handle_error(
      error: unknown,
      req: Request,
      res: Response,
      next: NextFunction,
    ): void
  }

  export = Layer
}
