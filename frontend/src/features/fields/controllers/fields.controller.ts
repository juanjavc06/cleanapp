import { getFieldsPaginated } from "../services/field.service";
import type { Field } from "../models/field.model";

export class FieldsController {
  items: Field[] = [];
  page = 1;
  hasMore = true;
  loading = false;

  async loadInitial(limit = 10, filters: Record<string, any> = {}) {
    this.loading = true;
    const res = await getFieldsPaginated({ page: 1, limit, filters });
    this.items = res.items ?? [];
    this.page = 1;
    this.hasMore = (res.items?.length ?? 0) === limit;
    this.loading = false;
    return { items: this.items, hasMore: this.hasMore };
  }

  async loadMore(limit = 10, filters: Record<string, any> = {}) {
    if (!this.hasMore || this.loading) return { items: this.items, hasMore: this.hasMore };
    this.loading = true;
    const nextPage = this.page + 1;
    const res = await getFieldsPaginated({ page: nextPage, limit, filters });
    this.items = [...this.items, ...(res.items ?? [])];
    this.page = nextPage;
    this.hasMore = (res.items?.length ?? 0) === limit;
    this.loading = false;
    return { items: this.items, hasMore: this.hasMore };
  }
}
