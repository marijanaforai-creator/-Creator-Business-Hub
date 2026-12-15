import Link from "next/link";

export default function HomePage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <section style={{ width: "min(760px, 100%)", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 24, padding: "clamp(28px, 6vw, 64px)", boxShadow: "0 20px 60px rgba(66,16,29,.08)" }}>
        <p style={{ color: "var(--accent)", fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", fontSize: 12 }}>Creator Business Hub</p>
        <h1 style={{ fontFamily: '"Playfair Display", serif', color: "var(--primary)", fontSize: "clamp(36px, 7vw, 58px)", lineHeight: 1.08, margin: "14px 0" }}>Tvoj digitalni biznis, na jednom mestu</h1>
        <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.7, maxWidth: 580 }}>Nova SaaS osnova je postavljena. Sledeći korak je povezivanje Supabase naloga, prijave i privatnog radnog prostora.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
          <Link href="/login" style={{ background: "var(--primary)", color: "white", padding: "12px 20px", borderRadius: 10, textDecoration: "none", fontWeight: 700 }}>Prijava</Link>
          <Link href="/signup" style={{ border: "1px solid var(--border)", padding: "12px 20px", borderRadius: 10, textDecoration: "none", fontWeight: 700 }}>Napravi nalog</Link>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 32 }}>Razvojna verzija · Demo sa GitHub Pages ostaje odvojen</p>
      </section>
    </main>
  );
}
