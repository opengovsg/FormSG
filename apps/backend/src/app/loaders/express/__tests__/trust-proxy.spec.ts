import express from 'express'
import request from 'supertest'

import { TRUST_PROXY_HOPS } from '../trust-proxy'

const CLIENT_IP = '203.0.113.7'
const CLOUDFLARE_EDGE_IP = '172.70.1.1'

// supertest's loopback socket stands in for the ALB's connection to the app.
const app = express()
  .set('trust proxy', TRUST_PROXY_HOPS)
  .get('/', (req, res) => res.send(req.ip))

const ipFor = async (xForwardedFor: string) =>
  (await request(app).get('/').set('X-Forwarded-For', xForwardedFor)).text

describe('TRUST_PROXY_HOPS', () => {
  it('resolves the client ip for client -> Cloudflare -> ALB', async () => {
    // Cloudflare appends the client, ALB appends the Cloudflare edge
    await expect(ipFor(`${CLIENT_IP}, ${CLOUDFLARE_EDGE_IP}`)).resolves.toBe(
      CLIENT_IP,
    )
  })

  it('ignores X-Forwarded-For forged by the client', async () => {
    await expect(
      ipFor(
        `6.6.6.6, 104.16.0.1, 10.0.0.1, ${CLIENT_IP}, ${CLOUDFLARE_EDGE_IP}`,
      ),
    ).resolves.toBe(CLIENT_IP)
  })
})
