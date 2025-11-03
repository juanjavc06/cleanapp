export class Field {
  constructor(
    public readonly _id: string,
    public project_id: string,
    public field_key: string,
    public name?: string,
    public order?: string,
    public visible?: boolean,
    public required?: boolean,
    public readonlyField?: boolean,
    public defaultValue?: any,
    public indexed?: boolean,
    public unique_per_project?: boolean,
  ) {}

  static create(props: Partial<Field>): Field {
    return new Field(
      String(props._id ?? ''),
      String(props.project_id ?? ''),
      String(props.field_key ?? ''),
      props.name,
      props.order,
      props.visible,
      props.required,
      props.readonlyField,
      props.defaultValue,
      props.indexed,
      props.unique_per_project,
    );
  }

  static fromObject(obj: any): Field {
    return new Field(
      String(obj?._id ?? ''),
      String(obj?.project_id ?? ''),
      String(obj?.field_key ?? ''),
      obj?.name,
      obj?.order,
      obj?.visible,
      obj?.required,
      obj?.readonly,
      obj?.defaultValue,
      obj?.indexed,
      obj?.unique_per_project,
    );
  }
}
