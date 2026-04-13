import { Redirect, Tabs } from "expo-router";

import { useAuth } from "../../src/shared/auth/auth-context";
import { canAccessVault, canApprovePayments } from "../../src/shared/permissions/access";

export default function AppLayout() {
  const { isAuthenticated, profile } = useAuth();

  if (!isAuthenticated || !profile) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4263eb",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="projects" options={{ title: "Projects" }} />
      <Tabs.Screen
        name="approvals"
        options={{
          title: "Approvals",
          href: canApprovePayments(profile.role) ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="vault"
        options={{
          title: "Vault",
          href: canAccessVault(profile.role) ? undefined : null,
        }}
      />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
