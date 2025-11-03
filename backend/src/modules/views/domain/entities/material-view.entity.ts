export class MaterialView {
  constructor(
    public readonly _id: string,
    public view_id: string,
    public snapshot: any,
  ) {}

  static create(props: Partial<MaterialView>): MaterialView {
    return new MaterialView(
      String(props._id ?? ''),
      String(props.view_id ?? ''),
      props.snapshot,
    );
  }

  static fromObject(obj: any): MaterialView {
    return new MaterialView(
      String(obj?._id ?? ''),
      String(obj?.view_id ?? ''),
      obj?.snapshot,
    );
  }
}
