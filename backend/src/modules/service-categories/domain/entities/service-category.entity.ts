import { ServiceCategoryProps } from '../interfaces/service-category-props.interface'

export class ServiceCategory {
  constructor(
    public _id: string,
    public key: string,
    public name: string,
    public description: string | undefined,
    public active: boolean,
  ) {}

  static create(props: ServiceCategoryProps): ServiceCategory {
    return new ServiceCategory(
      props._id!,
      props.key,
      props.name,
      props.description,
      props.active ?? true,
    )
  }
}
