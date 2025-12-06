import { AgentProps } from '../interfaces/agent-props.interface'

export class Agent {
  constructor(
    public _id: string,
    public userId: string,
    public name: string,
    public active: boolean,
  ) {}

  static create(props: AgentProps): Agent {
    return new Agent(
      props._id!,
      props.userId,
      props.name,
      props.active ?? true,
    )
  }
}
