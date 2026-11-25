import { queryOptions } from "@tanstack/react-query";
import { getSharedInventory } from "@/lib/inventory.functions";

export const inventoryQueryOptions = queryOptions({
  queryKey: ["shared-inventory"],
  queryFn: () => getSharedInventory(),
  staleTime: 10_000,
});
