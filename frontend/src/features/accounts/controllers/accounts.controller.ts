import { getAccountsCursor } from "../services/account.service";
import type { Account } from "../models/account.model";

export class AccountsController {
  items: Account[] = [];
  nextCursor: string | null = null;
  loading = false;

  async loadInitial(limit = 10, filters: Record<string, any> = {}) {
    this.loading = true;
    const page = await getAccountsCursor({ limit, after: null, filters });
    this.items = page.data;
    this.nextCursor = page.nextCursor;
    this.loading = false;
    return { items: this.items, nextCursor: this.nextCursor };
  }

  async loadMore(limit = 10, filters: Record<string, any> = {}) {
    if (!this.nextCursor || this.loading) return { items: this.items, nextCursor: this.nextCursor };
    this.loading = true;
    const page = await getAccountsCursor({ limit, after: this.nextCursor, filters });
    this.items = [...this.items, ...page.data];
    this.nextCursor = page.nextCursor;
    this.loading = false;
    return { items: this.items, nextCursor: this.nextCursor };
  }
}
