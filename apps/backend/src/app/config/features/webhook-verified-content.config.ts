import convict, { Schema } from 'convict'

export interface IWebhooksAndVerifiedContent {
  signingSecretKey: string
  webhookQueueUrl: string
  webhookEgressLanes: string
  webhookEgressLanesSsmParameter: string
}

const webhooksAndVerifiedContentSchema: Schema<IWebhooksAndVerifiedContent> = {
  signingSecretKey: {
    doc: 'The secret key for signing verified content passed into the database and for signing webhooks',
    format: String,
    default: null,
    env: 'SIGNING_SECRET_KEY',
  },
  webhookQueueUrl: {
    doc: 'URL of AWS SQS queue for webhook retries',
    format: String,
    // Allow this to default to empty string so retries can be disabled easily
    default: '',
    env: 'WEBHOOK_SQS_URL',
  },
  webhookEgressLanes: {
    doc: 'JSON document describing webhook egress lanes: destination host patterns, rate and queue URL per lane. Empty disables lane routing.',
    format: String,
    default: '',
    env: 'WEBHOOK_EGRESS_LANES',
  },
  webhookEgressLanesSsmParameter: {
    doc: 'Name of the SSM parameter holding the lane document. The webhook worker re-reads it periodically to apply rate changes without a deploy.',
    format: String,
    default: '',
    env: 'WEBHOOK_EGRESS_LANES_SSM_PARAMETER',
  },
}

export const webhooksAndVerifiedContentConfig = convict(
  webhooksAndVerifiedContentSchema,
)
  .validate({ allowed: 'strict' })
  .getProperties()
