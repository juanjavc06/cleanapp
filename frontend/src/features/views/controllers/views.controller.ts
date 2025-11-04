import { getViews } from "../services/view.service";
import type { View } from "../models/view.model";

export class ViewsController {
  items: View[] = [];
  loading = false;

  async loadAll(filters: Record<string, any> = {}) {
    this.loading = true;
    this.items = await getViews(filters);
    this.loading = false;
    return this.items;
  }
}
