export interface OptionalTaskProps {
  _id?: string
  key: string
  name: string
  description?: string
  active: boolean
}

export class OptionalTask {
  constructor(public readonly props: OptionalTaskProps) {}

  get id(): string | undefined {
    return this.props._id
  }
}
