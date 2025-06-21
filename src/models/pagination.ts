
export interface PaginationMeta{
  page: number;
  limit: number;

  pages?: number;
  total?: number;
  
  sort?: Record<string, any>;
  filters?: Record<string, any>;
}


export interface Pagination<T> {
  data: T[];
  meta: PaginationMeta
}