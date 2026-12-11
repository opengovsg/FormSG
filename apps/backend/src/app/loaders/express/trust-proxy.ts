/**
 * Value for express' `trust proxy` setting. Traffic reaches the app via
 * client -> Cloudflare -> ALB -> app, and the ALB only accepts traffic from
 * Cloudflare. Trusting the ALB and Cloudflare hops makes req.ip the address
 * Cloudflare saw, ignoring any client-supplied X-Forwarded-For entries.
 *
 * Must match the number of proxies in front of the app. Update it in the same
 * deploy as any edge change, e.g. 1 for client -> ALB -> app.
 */
export const TRUST_PROXY_HOPS = 2
