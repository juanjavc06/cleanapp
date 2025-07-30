import { FieldType } from '../../application/enums/field-type.enum';
import { ProspectFieldProps } from '../interfaces/prospect-field-props.interface';

export class ProspectField {
  constructor(
    public readonly _id: string | undefined,
    public name: string,
    public type: FieldType,
    public label?: string,
  ) {}

  static create(props: ProspectFieldProps) {
    return new ProspectField(props._id, props.name, props.type, props.label);
  }
}
