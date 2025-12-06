import { OrderProps } from '../interfaces/order-props.interface'

export class Order {
  constructor(
    public _id: string,
    public clientId: string,
    public agentId: string | undefined,
    public serviceId: string,
    public schedule: { start: Date; end?: Date },
    public location: { address: string; lat?: number; lng?: number } | undefined,
    public price: { base: number; extras?: Array<{ key: string; price: number }>; total: number },
    public status: string,
    public notes: string | undefined,
  ) {}

  static create(props: OrderProps): Order {
    return new Order(
      props._id!,
      props.clientId,
      props.agentId,
      props.serviceId,
      props.schedule,
      props.location,
      props.price,
      props.status,
      props.notes,
    )
  }
}
