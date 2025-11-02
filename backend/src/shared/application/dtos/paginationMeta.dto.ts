export interface PaginationMeta {
    total: number;
    limit: number;
    pages: number;
    page: number;
}

export interface PaginatedResult<T> {
    data: T[];
    meta: PaginationMeta;
}
