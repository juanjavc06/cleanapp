export type Field = {
  _id: string;
  project_id: string;
  field_key: string;
  name?: string;
  order?: string;
  visible?: boolean;
  required?: boolean;
  readonly?: boolean;
  defaultValue?: any;
  indexed?: boolean;
  unique_per_project?: boolean;
};

export type PaginatedResult<T> = {
  items: T[];
  meta?: Record<string, any>;
};
