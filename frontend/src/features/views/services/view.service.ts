import { fetcher } from "@/lib/fetcher";
import type { View } from "../models/view.model";

export async function getViews(filters?: Record<string, any>) {
  return fetcher<View[]>(`/views`, {
    method: "GET",
    params: filters ?? {},
  });
}
