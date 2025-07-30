import { FieldTemplateProps } from '../interfaces/field-template-props.interface';

export class FieldTemplate {
  constructor(
    public readonly _id: string | undefined,
    public name: string,
    public fieldIds: string[] = [],
  ) {}

  static create(props: FieldTemplateProps) {
    return new FieldTemplate(props._id, props.name, props.fieldIds);
  }
}
