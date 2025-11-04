export type AccountSnapshotItem = {
  field_key: string;
  value?: any;
};

export type Account = {
  _id: string;
  uuid: string;
  name: string;
  description?: string;
  project_id: string;
  user_id: string;
  snapshot?: AccountSnapshotItem[];
};

export type AccountCursorPage = {
  data: Account[];
  nextCursor: string | null;
};
