import { Redirect } from "expo-router";

import { useAuth } from "../src/shared/auth/auth-context";

export default function IndexScreen() {
  const { isAuthenticated } = useAuth();

  return <Redirect href={isAuthenticated ? "/(app)" : "/(auth)/sign-in"} />;
}
