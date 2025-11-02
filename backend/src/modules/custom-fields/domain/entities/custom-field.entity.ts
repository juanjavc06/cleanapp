import { CustomFieldProps } from '../interfaces/custom-field-props.interface';

export class CustomField {
  constructor(
    public readonly _id: string | undefined,
    public prospectId: string,
    public fieldId: string,
    public value: any,
  ) {}

  static create(props: CustomFieldProps) {
    return new CustomField(props._id, props.prospectId, props.fieldId, props.value);
  }
}
