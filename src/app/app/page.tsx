import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function WorkspacePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("workspace_memberships")
    .select("workspace_id, role, workspaces(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  const workspace = membership?.workspaces as { name: string } | null;

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div><p className="eyebrow">Creator Business Hub</p><h1>{workspace?.name ?? "Tvoj radni prostor"}</h1></div>
        <form action="/auth/signout" method="post"><button className="secondary-button">Odjava</button></form>
      </header>
      <section className="welcome-panel">
        <h2>Radni prostor je spreman za povezivanje</h2>
        <p>Prijavljena si kao {user.email}. Sledeće povezujemo postojeće module, podatke i podešavanja brenda sa ovim privatnim prostorom.</p>
        <span className="status-pill">Nalog je prijavljen</span>
      </section>
    </main>
  );
}
