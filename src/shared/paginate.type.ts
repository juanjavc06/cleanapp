export type Paginate<Doc> = {
  data?: Doc[];
  page?: number;
  limit?: number;
  total?: number;
  pages?: number;
  sort?: any;
}
