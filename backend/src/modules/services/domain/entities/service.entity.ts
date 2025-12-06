import { ServiceProps } from '../interfaces/service-props.interface'

export class Service {
  constructor(
    public _id: string,
    public categoryId: string,
    public key: string,
    public name: string,
    public basePrice: number,
    public durationMinutes: number,
    public extras: Array<{ key: string; name: string; price: number }> | undefined,
    public active: boolean,
  ) {}

  static create(props: ServiceProps): Service {
    return new Service(
      props._id!,
      props.categoryId,
      props.key,
      props.name,
      props.basePrice,
      props.durationMinutes,
      props.extras,
      props.active ?? true,
    )
  }
}
