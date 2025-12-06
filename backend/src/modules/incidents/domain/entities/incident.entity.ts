import { IncidentProps } from '../interfaces/incident-props.interface'

export class Incident {
  constructor(
    public _id: string,
    public orderId: string,
    public reporterUserId: string,
    public type: string,
    public description: string,
    public status: string,
    public resolutionNotes: string | undefined,
  ) {}

  static create(props: IncidentProps): Incident {
    return new Incident(
      props._id!,
      props.orderId,
      props.reporterUserId,
      props.type,
      props.description,
      props.status ?? 'open',
      props.resolutionNotes,
    )
  }
}
