
"use client";

import { useState } from "react";
import WorkspaceEditor from "./workspace-editor";

const modules = [
  { id: "dashboard", label: "Komandni centar", icon: "⌂" },
  { id: "goals", label: "Kaskadni ciljevi", icon: "◎" },
  { id: "courses", label: "Kursevi", icon: "▤" },
  { id: "products", label: "Proizvodi & Promptovi", icon: "◇" },
  { id: "launches", label: "Datumi lansiranja", icon: "◷" },
  { id: "batch", label: "Nedeljni plan & Batch", icon: "▦" },
  { id: "calendar", label: "Kalendar objava", icon: "▣" },
  { id: "newsletter", label: "E-mail & Newsletter", icon: "✉" },
];

export default function HubDashboard({
  workspaceName = "Creator Business Hub",
  userEmail = "",
  role = "owner",
}: {
  workspaceName?: string;
  userEmail?: string;
  role?: string;
}) {
  const [activeModule, setActiveModule] = useState("dashboard");

  const active = modules.find((m) => m.id === activeModule);

  return (
    <div className="hub-layout">
      <aside className="hub-sidebar">
        <div className="hub-brand">
          <div className="hub-brand-icon">DS</div>
          <div>
            <strong>Creator Business Hub</strong>
            <span>Digital Soul Workspace</span>
          </div>
        </div>

        <div className="hub-menu-label">RADNI PROSTOR</div>

        <nav className="hub-navigation">
          {modules.map((module) => (
            <button
              key={module.id}
              className={`hub-nav-item ${
                activeModule === module.id ? "active" : ""
              }`}
              onClick={() => setActiveModule(module.id)}
            >
              <span className="hub-nav-icon">{module.icon}</span>
              <span>{module.label}</span>
            </button>
          ))}
        </nav>

        <div className="hub-sidebar-bottom">
          <div className="hub-user">
            <div className="hub-avatar">
              {userEmail ? userEmail.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="hub-user-info">
              <strong>{workspaceName}</strong>
              <span>{role}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="hub-main">
        <header className="hub-topbar">
          <div>
            <span className="hub-topbar-label">TVOJ POSLOVNI SISTEM</span>
            <h1>{active?.label ?? "Komandni centar"}</h1>
          </div>

          <div className="hub-topbar-right">
            <span className="hub-status">
              <span className="hub-status-dot" />
              Supabase povezan
            </span>

            <form action="/auth/signout" method="post">
              <button className="hub-logout">Odjava</button>
            </form>
          </div>
        </header>

        {activeModule === "dashboard" && (
          <section className="hub-content">
            <div className="hub-welcome">
              <div>
                <span className="hub-eyebrow">DOBRO DOŠLA U SVOJ HUB</span>
                <h2>Jedno mesto za ceo digitalni biznis</h2>
                <p>
                  Organizuj proizvode, ciljeve, sadržaj, lansiranja i
                  poslovne aktivnosti iz jednog radnog prostora.
                </p>
              </div>
              <div className="hub-welcome-mark">DS</div>
            </div>

            <div className="hub-stats-grid">
              <div className="hub-stat-card">
                <span>Kursevi</span>
                <strong>—</strong>
                <small>Originalni modul</small>
              </div>

              <div className="hub-stat-card">
                <span>Digitalni proizvodi</span>
                <strong>Upravljanje</strong>
                <small>Supabase editor</small>
              </div>

              <div className="hub-stat-card">
                <span>Lansiranja</span>
                <strong>—</strong>
                <small>Originalni modul</small>
              </div>

              <div className="hub-stat-card">
                <span>Newsletter</span>
                <strong>—</strong>
                <small>Originalni modul</small>
              </div>
            </div>

            <div className="hub-section-heading">
              <div>
                <h2>Moduli tvog poslovanja</h2>
                <p>Izaberi oblast koju želiš da organizuješ</p>
              </div>
            </div>

            <div className="hub-module-grid">
              {modules.slice(1).map((module) => (
                <button
                  key={module.id}
                  className="hub-module-card"
                  onClick={() => setActiveModule(module.id)}
                >
                  <span className="hub-module-icon">{module.icon}</span>
                  <strong>{module.label}</strong>
                  <span className="hub-module-link">Otvori modul →</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeModule === "products" && (
          <section className="hub-content">
            <WorkspaceEditor />
          </section>
        )}

        {activeModule !== "dashboard" && activeModule !== "products" && (
          <section className="hub-content">
            <div className="hub-module-coming">
              <span className="hub-module-icon">{active?.icon}</span>
              <h2>{active?.label}</h2>
              <p>
                Ovo je mesto za originalni modul Creator Business Hub-a.
                Sledeće ćemo preneti njegovu postojeću funkcionalnost i
                povezati čuvanje podataka sa Supabase radnim prostorom.
              </p>
              <button
                className="hub-back-button"
                onClick={() => setActiveModule("dashboard")}
              >
                ← Nazad na Komandni centar
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
