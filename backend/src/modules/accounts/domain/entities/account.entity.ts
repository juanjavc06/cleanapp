export class AccountSnapshotItem {
  constructor(
    public field_key: string,
    public value: any,
  ) {}

  static fromObject(obj: any): AccountSnapshotItem {
    return new AccountSnapshotItem(String(obj?.field_key ?? ''), obj?.value);
  }
}

export class Account {
  constructor(
    public readonly _id: string,
    public uuid: string,
    public name: string,
    public description: string | undefined,
    public project_id: string,
    public user_id: string,
    public snapshot: AccountSnapshotItem[] = [],
  ) {}

  static create(props: Partial<Account>): Account {
    return new Account(
      String(props._id ?? ''),
      String(props.uuid ?? ''),
      String(props.name ?? ''),
      props.description,
      String(props.project_id ?? ''),
      String(props.user_id ?? ''),
      (props.snapshot ?? []).map(AccountSnapshotItem.fromObject),
    );
  }

  static fromObject(obj: any): Account {
    return new Account(
      String(obj?._id ?? ''),
      String(obj?.uuid ?? ''),
      String(obj?.name ?? ''),
      obj?.description,
      String(obj?.project_id ?? ''),
      String(obj?.user_id ?? ''),
      Array.isArray(obj?.snapshot) ? obj.snapshot.map(AccountSnapshotItem.fromObject) : [],
    );
  }
}
