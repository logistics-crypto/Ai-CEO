import type { UserRole } from "../types/domain";

export function canManageProjects(role: UserRole) {
  return role === "ceo";
}

export function canApprovePayments(role: UserRole) {
  return role === "ceo";
}

export function canAccessVault(role: UserRole) {
  return role === "ceo";
}
