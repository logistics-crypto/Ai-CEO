import { Text } from "react-native";

import { useAuth } from "../../shared/auth/auth-context";
import { canAccessVault } from "../../shared/permissions/access";
import { AppScreen, ScreenTitle, SectionCard, StatRow } from "../../shared/ui/primitives";

export function VaultScreen() {
  const { profile } = useAuth();

  if (!profile || !canAccessVault(profile.role)) {
    return (
      <AppScreen>
        <ScreenTitle
          eyebrow="Restricted"
          title="Private asset vault"
          description="The vault remains invisible to PMs and is separated at the route and policy layers."
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="CEO vault"
        title="Private assets stay outside PM scope"
        description="This placeholder is where the CEO-only asset register, ownership documents, and maintenance costs will live."
      />

      <SectionCard title="Example asset" subtitle="Range Rover Autobiography">
        <StatRow label="Purchase amount" value="NGN 95,000,000" />
        <StatRow label="Maintenance spend" value="NGN 1,250,000" />
        <StatRow label="Last document" value="Insurance renewal.pdf" />
        <Text>Next security step: enforce a dedicated `ceo-vault` bucket plus CEO-only RLS on asset metadata.</Text>
      </SectionCard>
    </AppScreen>
  );
}
