import { Link } from "expo-router";
import { Text } from "react-native";

import { AppScreen, ScreenTitle } from "../src/shared/ui/primitives";

export default function NotFoundScreen() {
  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="Missing route"
        title="Screen not found"
        description="The route does not exist in the current CEP scaffold."
      />
      <Link href="/(app)" asChild>
        <Text style={{ color: "#4263eb", fontSize: 16, fontWeight: "600" }}>Return to dashboard</Text>
      </Link>
    </AppScreen>
  );
}
