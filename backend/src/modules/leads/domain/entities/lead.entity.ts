export class LeadSnapshotItem {
  constructor(
    public field_key: string,
    public value: any,
  ) {}

  static fromObject(obj: any): LeadSnapshotItem {
    return new LeadSnapshotItem(String(obj?.field_key ?? ''), obj?.value);
  }
}

export class Lead {
  constructor(
    public readonly _id: string,
    public uuid: string,
    public name: string,
    public description: string | undefined,
    public project_id: string,
    public user_id: string,
    public snapshot: LeadSnapshotItem[] = [],
  ) {}

  static create(props: Partial<Lead>): Lead {
    return new Lead(
      String(props._id ?? ''),
      String(props.uuid ?? ''),
      String(props.name ?? ''),
      props.description,
      String(props.project_id ?? ''),
      String(props.user_id ?? ''),
      (props.snapshot ?? []).map(LeadSnapshotItem.fromObject),
    );
  }

  static fromObject(obj: any): Lead {
    return new Lead(
      String(obj?._id ?? ''),
      String(obj?.uuid ?? ''),
      String(obj?.name ?? ''),
      obj?.description,
      String(obj?.project_id ?? ''),
      String(obj?.user_id ?? ''),
      Array.isArray(obj?.snapshot) ? obj.snapshot.map(LeadSnapshotItem.fromObject) : [],
    );
  }
}
