
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HubDashboard from "./hub-dashboard";

export default async function WorkspacePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: membership, error: membershipError } = await supabase
    .from("workspace_memberships")
    .select("workspace_id, role, workspaces(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    console.error(
      "Greška pri učitavanju članstva:",
      membershipError.message
    );
  }

  const workspace = Array.isArray(membership?.workspaces)
    ? membership.workspaces[0] ?? null
    : membership?.workspaces ?? null;

  const workspaceId = membership?.workspace_id;

  if (workspaceId) {
    const [dataResult, settingsResult] = await Promise.all([
      supabase
        .from("workspace_data")
        .select("data, schema_version, updated_at")
        .eq("workspace_id", workspaceId)
        .maybeSingle(),

      supabase
        .from("workspace_settings")
        .select("brand_name, logo_url, theme")
        .eq("workspace_id", workspaceId)
        .maybeSingle(),
    ]);

    if (dataResult.error) {
      console.error(
        "Greška workspace_data:",
        dataResult.error.message
      );
    }

    if (settingsResult.error) {
      console.error(
        "Greška workspace_settings:",
        settingsResult.error.message
      );
    }
  }

  return (
    <HubDashboard
      workspaceName={workspace?.name ?? "Tvoj radni prostor"}
      userEmail={user.email ?? ""}
      role={membership?.role ?? "owner"}
    />
  );
}
