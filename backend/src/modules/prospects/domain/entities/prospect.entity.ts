import { ProspectProps } from '../interfaces/prospect-props.interface';

export class Prospect {
  constructor(
    public readonly _id: string | undefined,
    public name: string,
    public fields: Record<string, unknown> = {},
  ) {
    if (!name) throw new Error('El nombre es obligatorio');
  }

  static create(props: ProspectProps) {
    return new Prospect(props._id, props.name, props.fields ?? {});
  }
}
