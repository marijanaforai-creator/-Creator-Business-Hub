import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function WorkspacePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } = await supabase
    .from("workspace_memberships")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError || !membership) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <section style={{ maxWidth: 560, textAlign: "center" }}>
          <h1>Radni prostor nije pronađen</h1>
          <p>Za ovaj nalog još nije kreiran ili dodeljen radni prostor. Obrati se administratoru.</p>
          <form action="/auth/signout" method="post">
            <button type="submit">Odjava</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main style={{ width: "100%", height: "100vh", minHeight: "100dvh", overflow: "hidden" }}>
      <iframe
        title="Creator Business Hub"
        src="/app/hub-frame"
        style={{ display: "block", width: "100%", height: "100%", border: 0 }}
        allow="clipboard-write"
      />
    </main>
  );
}
