import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { data: membership, error: membershipError } = await supabase
    .from("workspace_memberships")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError || !membership) {
    return new NextResponse("Workspace not found", { status: 403 });
  }

  try {
    const filePath = join(process.cwd(), "legacy", "creator-business-hub.html");
    let html = await readFile(filePath, "utf8");

    const sidebarFooterMarker = '    <div class="sidebar-footer">';
    if (!html.includes(sidebarFooterMarker)) {
      throw new Error("Original Hub sidebar footer marker was not found.");
    }

    const signOutForm = `
      <form action="/auth/signout" method="post" style="width:100%;">
        <button class="side-btn" type="submit" style="width:100%;">Odjava</button>
      </form>`;

    html = html.replace(
      sidebarFooterMarker,
      sidebarFooterMarker + signOutForm
    );

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Security-Policy": "frame-ancestors 'self'",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "same-origin",
      },
    });
  } catch (error) {
    console.error("Creator Business Hub HTML could not be served:", error);
    return new NextResponse("Creator Business Hub is temporarily unavailable.", {
      status: 500,
    });
  }
}
