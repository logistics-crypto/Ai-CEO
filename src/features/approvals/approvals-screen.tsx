import { Text } from "react-native";

import { demoApprovals } from "../mock/demo-data";
import { useAuth } from "../../shared/auth/auth-context";
import { canApprovePayments } from "../../shared/permissions/access";
import { AppScreen, ScreenTitle, SectionCard, StatRow } from "../../shared/ui/primitives";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ApprovalsScreen() {
  const { profile } = useAuth();

  if (!profile || !canApprovePayments(profile.role)) {
    return (
      <AppScreen>
        <ScreenTitle
          eyebrow="Restricted"
          title="Approval queue is CEO-only"
          description="PMs should never be able to approve final payments, so this route is intentionally blocked."
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="Approvals"
        title="Pending financial actions"
        description="This screen maps to the first secure payment request and approval slice."
      />

      {demoApprovals.map((item) => (
        <SectionCard key={item.id} title={item.projectName} subtitle={`${item.vendor} · ${item.status}`}>
          <StatRow label="Amount" value={formatNaira(item.amount)} />
          <StatRow label="Requested by" value={item.requestedBy} />
          <Text>Next backend step: route approval decisions through a stored function that also writes ledger events and audit logs.</Text>
        </SectionCard>
      ))}
    </AppScreen>
  );
}
