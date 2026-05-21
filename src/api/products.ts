import { api } from "./client";
import type { Product } from "../types/api";

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await api.get<Product[]>("/products");
  return data;
}
