
export interface PaginationMeta{
  page: number;
  limit: number;

  pages?: number;
  total?: number;

  search?: string | undefined;
  
  sorts?: Record<string, any | boolean>[];
  filters?: Record<string, any>;
}


export interface Pagination<T> {
  data: T[];
  meta: PaginationMeta
}