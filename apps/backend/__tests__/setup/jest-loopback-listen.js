/**
 * supertest opens each app on every interface, then calls it on 127.0.0.1.
 * macOS will hand out a port that another program, such as another worker's
 * mongod, already holds on 127.0.0.1, so that program gets the request.
 * Binding to 127.0.0.1 makes the OS pick a port that is free there.
 *
 * This uses _listen2 because supertest reads the port synchronously, and the
 * public listen() is asynchronous once it is given a host.
 */
const net = require('net')

const PATCHED = Symbol.for('formsg.loopbackListen')

if (process.platform === 'darwin' && !net.Server.prototype[PATCHED]) {
  const originalListen = net.Server.prototype.listen

  net.Server.prototype.listen = function (...args) {
    const [port, callback] = args
    const isEphemeral =
      port === 0 &&
      (args.length === 1 ||
        (args.length === 2 && typeof callback === 'function'))
    if (!isEphemeral) return originalListen.apply(this, args)

    if (callback) this.once('listening', callback)
    this._listen2('127.0.0.1', 0, 4, 511)
    return this
  }
  net.Server.prototype[PATCHED] = true
}
