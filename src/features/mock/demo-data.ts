import type { ApprovalItem, NotificationItem, ProjectSummary } from "../../shared/types/domain";

export const demoProjects: ProjectSummary[] = [
  {
    id: "kaduna-project",
    name: "Kaduna Project",
    location: "Kaduna",
    status: "active",
    budget: 15000000,
    spent: 5000000,
    assignedPm: "Musa",
  },
  {
    id: "lagos-project",
    name: "Lagos Site Expansion",
    location: "Lagos",
    status: "at_risk",
    budget: 22000000,
    spent: 18750000,
    assignedPm: "Bimpe",
  },
];

export const demoApprovals: ApprovalItem[] = [
  {
    id: "cement-invoice",
    projectName: "Kaduna Project",
    vendor: "Northern Cement Ltd",
    amount: 2000000,
    status: "pending",
    requestedBy: "Musa",
  },
  {
    id: "generator-repair",
    projectName: "Lagos Site Expansion",
    vendor: "Prime Diesel Works",
    amount: 650000,
    status: "approved",
    requestedBy: "Bimpe",
  },
];

export const demoNotifications: NotificationItem[] = [
  {
    id: "approval-needed",
    tier: "yellow",
    title: "Approval needed",
    body: "Musa submitted a 2,000,000 invoice for Kaduna Project.",
  },
  {
    id: "budget-alert",
    tier: "red",
    title: "Budget overrun risk",
    body: "Lagos Site Expansion has used 85% of budget.",
  },
  {
    id: "morning-brief",
    tier: "blue",
    title: "Morning brief ready",
    body: "2 approvals pending, 1 missing receipt, and 1 meeting this afternoon.",
  },
];
