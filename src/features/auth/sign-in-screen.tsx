import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";

import { useAuth } from "../../shared/auth/auth-context";
import { isSupabaseConfigured } from "../../shared/api/supabase";
import { AppScreen, ScreenTitle, SectionCard } from "../../shared/ui/primitives";

export function SignInScreen() {
  const { signInWithPassword, startMockSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    try {
      setError(null);
      await signInWithPassword(email.trim(), password);
      router.replace("/(app)");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to sign in.");
    }
  }

  function launchMock(role: "ceo" | "pm") {
    startMockSession(role);
    router.replace("/(app)");
  }

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="CEP"
        title="Executive control, one mobile surface"
        description="Secure sign-in for CEO and project managers, with a mock preview path while Supabase is being wired."
      />

      <SectionCard
        title="Sign in"
        subtitle={isSupabaseConfigured ? "Use your Supabase-backed credentials." : "Supabase is not configured yet."}
      >
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          style={styles.input}
          value={email}
        />
        <TextInput
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          style={styles.input}
          value={password}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable onPress={handleSignIn} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Sign in</Text>
        </Pressable>
      </SectionCard>

      <SectionCard title="Preview the MVP scaffold" subtitle="Use a mock role to explore the initial workflow and screen architecture.">
        <View style={styles.buttonRow}>
          <Pressable onPress={() => launchMock("ceo")} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Continue as CEO</Text>
          </Pressable>
          <Pressable onPress={() => launchMock("pm")} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Continue as PM</Text>
          </Pressable>
        </View>
      </SectionCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#f8fafc",
    borderColor: "#cbd5e1",
    borderRadius: 12,
    borderWidth: 1,
    color: "#0f172a",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  error: {
    color: "#b91c1c",
    fontSize: 14,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#4263eb",
    borderRadius: 12,
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonRow: {
    gap: 12,
  },
  secondaryButton: {
    alignItems: "center",
    borderColor: "#4263eb",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
  },
  secondaryButtonText: {
    color: "#4263eb",
    fontSize: 16,
    fontWeight: "700",
  },
});
