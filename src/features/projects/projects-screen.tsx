import { Text } from "react-native";

import { demoProjects } from "../mock/demo-data";
import { useAuth } from "../../shared/auth/auth-context";
import { canManageProjects } from "../../shared/permissions/access";
import { AppScreen, ScreenTitle, SectionCard, StatRow } from "../../shared/ui/primitives";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProjectsScreen() {
  const { profile } = useAuth();
  const visibleProjects =
    profile?.role === "ceo" ? demoProjects : demoProjects.filter((project) => project.assignedPm === "Musa");

  return (
    <AppScreen>
      <ScreenTitle
        eyebrow="Projects"
        title={canManageProjects(profile?.role ?? "pm") ? "Company-wide portfolio" : "Assigned projects only"}
        description="This route is intended to become the Supabase-backed project list with PM assignment and budget visibility."
      />

      {visibleProjects.map((project) => (
        <SectionCard key={project.id} title={project.name} subtitle={`${project.location} · ${project.status}`}>
          <StatRow label="Budget" value={formatNaira(project.budget)} />
          <StatRow label="Spent" value={formatNaira(project.spent)} />
          <StatRow label="Assigned PM" value={project.assignedPm} />
          <Text>
            Next step: replace this mock card with a paginated query and project detail flow backed by RLS policies.
          </Text>
        </SectionCard>
      ))}
    </AppScreen>
  );
}
