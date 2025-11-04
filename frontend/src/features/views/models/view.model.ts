export type View = {
  _id: string;
  project_id: string;
  filters?: string;
  sorts?: any;
  columns?: Array<{ key: string; label: string }>;
  view_template_id?: string;
};
