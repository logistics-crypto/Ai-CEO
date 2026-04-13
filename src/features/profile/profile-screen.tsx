import { Pressable, StyleSheet, Text } from "react-native";

import { isSupabaseConfigured } from "../../shared/api/supabase";
import { useAuth } from "../../shared/auth/auth-context";
import { AppScreen, ScreenTitle, SectionCard, StatRow } from "../../shared/ui/primitives";

export function ProfileScreen() {
  const { profile, signOut } = useAuth();

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="Profile"
        title={profile?.fullName ?? "Session"}
        description="Quick visibility into the current session state and backend configuration."
      />

      <SectionCard title="Session details">
        <StatRow label="Email" value={profile?.email ?? "-"} />
        <StatRow label="Role" value={profile?.role ?? "-"} />
        <StatRow label="Supabase" value={isSupabaseConfigured ? "Configured" : "Not configured"} />
      </SectionCard>

      <SectionCard title="Development notes" subtitle="The scaffold currently uses mock data for the dashboard and core flows.">
        <Text>Next integration target: replace mock cards with React Query hooks against Supabase tables and RPC functions.</Text>
      </SectionCard>

      <Pressable
        onPress={() => {
          void signOut();
        }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "#0f172a",
    borderRadius: 12,
    paddingVertical: 14,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
