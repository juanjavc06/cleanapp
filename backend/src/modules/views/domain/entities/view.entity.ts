export class View {
  constructor(
    public readonly _id: string,
    public project_id: string,
    public filters?: string,
    public sorts?: any,
    public columns?: any,
    public view_template_id?: string,
    public is_default?: boolean,
  ) {}

  static create(props: Partial<View>): View {
    return new View(
      String(props._id ?? ''),
      String(props.project_id ?? ''),
      props.filters,
      props.sorts,
      props.columns,
      props.view_template_id ? String(props.view_template_id) : undefined,
      props.is_default,
    );
  }

  static fromObject(obj: any): View {
    return new View(
      String(obj?._id ?? ''),
      String(obj?.project_id ?? ''),
      obj?.filters,
      obj?.sorts,
      obj?.columns,
      obj?.view_template_id ? String(obj.view_template_id) : undefined,
      obj?.is_default,
    );
  }
}
