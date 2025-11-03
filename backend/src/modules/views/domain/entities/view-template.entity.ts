export class ViewTemplate {
  constructor(
    public readonly _id: string,
    public project_id: string,
    public view_template_id?: string,
    public columns?: any,
    public sorts?: any,
    public filters?: string,
  ) {}

  static create(props: Partial<ViewTemplate>): ViewTemplate {
    return new ViewTemplate(
      String(props._id ?? ''),
      String(props.project_id ?? ''),
      props.view_template_id ? String(props.view_template_id) : undefined,
      props.columns,
      props.sorts,
      props.filters,
    );
  }

  static fromObject(obj: any): ViewTemplate {
    return new ViewTemplate(
      String(obj?._id ?? ''),
      String(obj?.project_id ?? ''),
      obj?.view_template_id ? String(obj.view_template_id) : undefined,
      obj?.columns,
      obj?.sorts,
      obj?.filters,
    );
  }
}
