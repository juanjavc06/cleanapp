import { fetcher } from "@/lib/fetcher";
import type { Customer } from "../models/customer.model";

export async function getCustomerPublicById(id: string): Promise<Customer> {
  return await fetcher(`/clients/${id}`, { method: "GET" });
}
