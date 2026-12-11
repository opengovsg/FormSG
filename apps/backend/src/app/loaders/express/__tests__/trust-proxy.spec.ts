import express from 'express'
import request from 'supertest'

import { TRUSTED_PROXIES } from '../trust-proxy'

const CLIENT_IP = '203.0.113.7'
const CLOUDFLARE_EDGE_IP = '172.70.1.1'

// supertest connects over loopback, which stands in for the ALB's socket
// address since 'uniquelocal' does not cover 127.0.0.1.
const app = express()
  .set('trust proxy', ['loopback', ...TRUSTED_PROXIES])
  .get('/', (req, res) => res.send(req.ip))

const ipFor = async (xForwardedFor: string) =>
  (await request(app).get('/').set('X-Forwarded-For', xForwardedFor)).text

describe('TRUSTED_PROXIES', () => {
  it('resolves the client ip for client -> Cloudflare -> ALB', async () => {
    // Cloudflare appends the client, ALB appends the Cloudflare edge
    await expect(ipFor(`${CLIENT_IP}, ${CLOUDFLARE_EDGE_IP}`)).resolves.toBe(
      CLIENT_IP,
    )
  })

  it('ignores X-Forwarded-For forged by the client behind Cloudflare', async () => {
    await expect(
      ipFor(
        `6.6.6.6, 104.16.0.1, 10.0.0.1, ${CLIENT_IP}, ${CLOUDFLARE_EDGE_IP}`,
      ),
    ).resolves.toBe(CLIENT_IP)
  })

  it('ignores X-Forwarded-For forged by a client hitting the ALB directly', async () => {
    // ALB appends the client's address after the forged entries
    await expect(ipFor(`${CLOUDFLARE_EDGE_IP}, ${CLIENT_IP}`)).resolves.toBe(
      CLIENT_IP,
    )
  })

  it('resolves the client ip for client -> ALB once Cloudflare is removed', async () => {
    await expect(ipFor(CLIENT_IP)).resolves.toBe(CLIENT_IP)
  })
})
