import { Text } from "react-native";

import { demoApprovals, demoNotifications, demoProjects } from "../mock/demo-data";
import { useAuth } from "../../shared/auth/auth-context";
import { AppScreen, ScreenTitle, SectionCard, StatRow } from "../../shared/ui/primitives";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DashboardScreen() {
  const { profile } = useAuth();

  const pendingApprovals = demoApprovals.filter((item) => item.status === "pending").length;
  const missingReceipts = 1;
  const totalBudget = demoProjects.reduce((sum, project) => sum + project.budget, 0);
  const totalSpent = demoProjects.reduce((sum, project) => sum + project.spent, 0);

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow={profile?.role === "ceo" ? "CEO overview" : "PM overview"}
        title={`Welcome, ${profile?.fullName ?? "Operator"}`}
        description="This scaffold focuses on the secure MVP slice: scoped projects, approvals, documents, and auditability."
      />

      <SectionCard title="Executive pulse" subtitle="The first dashboard summary for morning brief style context.">
        <StatRow label="Projects in view" value={String(profile?.role === "ceo" ? demoProjects.length : 1)} />
        <StatRow label="Pending approvals" value={String(profile?.role === "ceo" ? pendingApprovals : 0)} />
        <StatRow label="Missing receipts" value={String(missingReceipts)} />
        <StatRow label="Budget tracked" value={formatNaira(totalBudget)} />
        <StatRow label="Spent to date" value={formatNaira(totalSpent)} />
      </SectionCard>

      <SectionCard title="Next secure slice" subtitle="What this repo is now structured to implement next.">
        <Text>Role-scoped Supabase auth, project assignment, payment request submission, approval handling, and audit logs.</Text>
      </SectionCard>

      <SectionCard title="Latest notifications" subtitle="Tiered in-app alerts for approvals, risk, and briefs.">
        {demoNotifications.map((notification) => (
          <Text key={notification.id}>
            {notification.tier.toUpperCase()}: {notification.title} - {notification.body}
          </Text>
        ))}
      </SectionCard>
    </AppScreen>
  );
}
