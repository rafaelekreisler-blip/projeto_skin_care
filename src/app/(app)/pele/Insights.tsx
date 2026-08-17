"use client";

import { useState } from "react";
import type { InsightPele } from "@/lib/tipos";

/**
 * Fica escondido por padrão: mostrar isso sempre visível polui a home. São
 * insights-chave (3–5 linhas), não o histórico inteiro de feedback.
 */
export function Insights({ insights }: { insights: InsightPele[] }) {
  const [aberto, setAberto] = useState(false);

  return (
    <section style={{ margin: "18px 0" }}>
      <button
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        style={{
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          fontSize: 13,
          color: "var(--azul-suave)",
          textDecoration: "underline",
          textUnderlineOffset: 3,
          cursor: "pointer",
        }}
      >
        O que já sabemos sobre sua pele
      </button>

      {aberto && (
        <div className="card" style={{ marginTop: 10 }}>
          {insights.length === 0 ? (
            <p
              className="corpo"
              style={{ fontSize: 13.5, margin: 0, color: "var(--azul-suave)" }}
            >
              Ainda estamos aprendendo. Registre sua pele por alguns dias e isto
              começa a se preencher.
            </p>
          ) : (
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                display: "flex",
                flexDirection: "column",
                gap: 7,
              }}
            >
              {insights.map((i) => (
                <li key={i.id} style={{ fontSize: 13.5, lineHeight: 1.55 }}>
                  {i.texto}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
