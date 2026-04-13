export type UserRole = "ceo" | "pm";

export type ProjectStatus = "active" | "at_risk" | "completed";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type NotificationTier = "red" | "yellow" | "blue";

export type UserProfile = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

export type ProjectSummary = {
  id: string;
  name: string;
  location: string;
  status: ProjectStatus;
  budget: number;
  spent: number;
  assignedPm: string;
};

export type ApprovalItem = {
  id: string;
  projectName: string;
  vendor: string;
  amount: number;
  status: ApprovalStatus;
  requestedBy: string;
};

export type NotificationItem = {
  id: string;
  tier: NotificationTier;
  title: string;
  body: string;
};
