import { FieldTypeEnum } from '../enums/field-type.enum';

export class FieldDefinition {
  constructor(
    public readonly _id: string,
    public project_id: string,
    public key: string,
    public name?: string,
    public type?: FieldTypeEnum,
    public validator?: Array<{ params?: any; enabled?: boolean }>,
    public options?: Array<{ value: string; label: string }>,
  ) {}

  static create(props: Partial<FieldDefinition>): FieldDefinition {
    return new FieldDefinition(
      String(props._id ?? ''),
      String(props.project_id ?? ''),
      String(props.key ?? ''),
      props.name,
      props.type,
      props.validator,
      props.options,
    );
  }

  static fromObject(obj: any): FieldDefinition {
    return new FieldDefinition(
      String(obj?._id ?? ''),
      String(obj?.project_id ?? ''),
      String(obj?.key ?? ''),
      obj?.name,
      obj?.type,
      obj?.validator,
      obj?.options,
    );
  }
}
