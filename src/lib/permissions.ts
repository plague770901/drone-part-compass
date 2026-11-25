export type EmployeeRole = "admin" | "staff";

export const canEditInventory = (_role: EmployeeRole) => true;
export const canManageMembers = (role: EmployeeRole) => role === "admin";
export const isValidStockQuantity = (quantity: number) =>
  Number.isInteger(quantity) && quantity >= 0 && quantity <= 1_000_000;
