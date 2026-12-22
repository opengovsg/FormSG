import { WebhookProducer } from './webhook.producer'
import { resolveLane, WebhookEgressLane } from './webhook-egress-lanes'

export class WebhookEgressRouter {
  private readonly producers = new Map<string, WebhookProducer>()

  constructor(
    readonly lanes: readonly WebhookEgressLane[],
    private readonly createProducer: (queueUrl: string) => WebhookProducer = (
      queueUrl,
    ) => new WebhookProducer(queueUrl),
  ) {}

  resolveLane(webhookUrl: string): WebhookEgressLane | undefined {
    return resolveLane(this.lanes, webhookUrl)
  }

  laneNamed(name: string): WebhookEgressLane | undefined {
    return this.lanes.find((lane) => lane.name === name)
  }

  producerFor(lane: WebhookEgressLane): WebhookProducer {
    let producer = this.producers.get(lane.queueUrl)
    if (!producer) {
      producer = this.createProducer(lane.queueUrl)
      this.producers.set(lane.queueUrl, producer)
    }
    return producer
  }
}
