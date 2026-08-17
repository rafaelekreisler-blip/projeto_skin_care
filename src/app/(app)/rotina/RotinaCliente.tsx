"use client";

import { useState, useTransition } from "react";
import { alternarPasso } from "./acoes";
import { IconeCheck, IconeLua, IconeSol, IconeVoltar } from "@/components/icones";
import {
  dataCurta,
  dataISO,
  gradeDoMes,
  nomeDoMes,
  type RotinaPasso,
} from "@/lib/tipos";

type StatusDia = "ok" | "gap" | "partial";

/**
 * Calendário (macro) → timeline (dia), com transição de verdade.
 * Este calendário marca completo/lacuna/hoje — é diferente do calendário da
 * home, que marca eventos do diário de pele. Os dois coexistem de propósito.
 */
export function RotinaCliente({
  passos,
  statusPorDia,
  concluidosPorDia,
}: {
  passos: RotinaPasso[];
  statusPorDia: Record<string, StatusDia>;
  concluidosPorDia: Record<string, string[]>;
}) {
  const hoje = dataISO(new Date());
  const [diaAberto, setDiaAberto] = useState<string | null>(null);

  if (diaAberto) {
    return (
      <Timeline
        data={diaAberto}
        passos={passos}
        concluidos={concluidosPorDia[diaAberto] ?? []}
        aoVoltar={() => setDiaAberto(null)}
      />
    );
  }

  return (
    <section>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <p className="mono-label" style={{ margin: 0 }}>
          {nomeDoMes()}
        </p>
        <button
          onClick={() => setDiaAberto(hoje)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            font: "inherit",
            fontSize: 12.5,
            color: "var(--vinho)",
            cursor: "pointer",
          }}
        >
          Ver hoje
        </button>
      </div>

      <div className="cal-grid">
        {["d", "s", "t", "q", "q", "s", "s"].map((letra, i) => (
          <span
            key={i}
            className="mono-label"
            style={{ textAlign: "center", fontSize: 9.5 }}
          >
            {letra}
          </span>
        ))}

        {gradeDoMes().map((celula) => {
          const status = statusPorDia[celula.data];
          // Dias futuros ficam apagados e não clicáveis.
          const clicavel = celula.doMes && !celula.futuro;

          return (
            <button
              key={celula.data}
              disabled={!clicavel}
              onClick={() => setDiaAberto(celula.data)}
              className={[
                "cal-dia",
                celula.doMes ? "" : "fora",
                celula.hoje ? "hoje" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                background: celula.hoje ? "var(--creme)" : "none",
                border: "none",
                font: "inherit",
                cursor: clicavel ? "pointer" : "default",
                opacity: celula.futuro ? 0.35 : 1,
              }}
            >
              <span>{celula.dia}</span>
              <span className="cal-dots">
                {status && (
                  <span
                    className={`dot ${celula.hoje && status !== "gap" ? "partial" : status}`}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="cal-legenda">
        <span>
          <i style={{ ...ponto, background: "var(--azul-marinho)" }} /> completa
        </span>
        <span>
          <i style={{ ...ponto, background: "var(--vinho)" }} /> lacuna
        </span>
        <span>
          <i
            style={{
              ...ponto,
              background: "transparent",
              border: "1px solid var(--azul-marinho)",
            }}
          />{" "}
          hoje
        </span>
      </div>
    </section>
  );
}

function Timeline({
  data,
  passos,
  concluidos,
  aoVoltar,
}: {
  data: string;
  passos: RotinaPasso[];
  concluidos: string[];
  aoVoltar: () => void;
}) {
  const [pendente, iniciar] = useTransition();
  const [marcados, setMarcados] = useState<Set<string>>(new Set(concluidos));
  const ehHoje = data === dataISO(new Date());

  function alternar(passoId: string) {
    // Atualiza a interface na hora e reconcilia com o servidor depois —
    // marcar um passo não pode esperar o round-trip.
    setMarcados((antes) => {
      const proximo = new Set(antes);
      if (proximo.has(passoId)) proximo.delete(passoId);
      else proximo.add(passoId);
      return proximo;
    });
    iniciar(() => {
      alternarPasso(passoId, data);
    });
  }

  const manha = passos.filter((p) => p.periodo === "manha");
  const noite = passos.filter((p) => p.periodo === "noite");

  return (
    <section>
      <button
        onClick={aoVoltar}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          fontSize: 13,
          color: "var(--azul-marinho)",
          cursor: "pointer",
          marginBottom: 14,
        }}
      >
        <IconeVoltar />
        {ehHoje ? "Hoje" : dataCurta(data)}
      </button>

      <BlocoPeriodo
        titulo="Manhã"
        Icone={IconeSol}
        passos={manha}
        marcados={marcados}
        aoAlternar={alternar}
        pendente={pendente}
      />
      <BlocoPeriodo
        titulo="Noite"
        Icone={IconeLua}
        passos={noite}
        marcados={marcados}
        aoAlternar={alternar}
        pendente={pendente}
      />
    </section>
  );
}

function BlocoPeriodo({
  titulo,
  Icone,
  passos,
  marcados,
  aoAlternar,
  pendente,
}: {
  titulo: string;
  Icone: (p: { width?: number; height?: number }) => React.ReactElement;
  passos: RotinaPasso[];
  marcados: Set<string>;
  aoAlternar: (id: string) => void;
  pendente: boolean;
}) {
  if (passos.length === 0) return null;

  return (
    <div style={{ marginBottom: 22 }}>
      <p
        className="mono-label"
        style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}
      >
        <Icone />
        {titulo}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {passos.map((passo) => {
          const feito = marcados.has(passo.id);
          return (
            <article key={passo.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
                <button
                  onClick={() => aoAlternar(passo.id)}
                  disabled={pendente}
                  aria-pressed={feito}
                  aria-label={`Marcar ${passo.titulo}`}
                  style={{
                    flexShrink: 0,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    marginTop: 2,
                    border: `1.5px solid ${feito ? "var(--azul-marinho)" : "rgba(30,51,80,.25)"}`,
                    background: feito ? "var(--azul-marinho)" : "transparent",
                    color: "var(--bege)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  {feito && <IconeCheck width={13} height={13} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: 16.5 }}>{passo.titulo}</h3>
                  {passo.porque && (
                    <p
                      className="corpo"
                      style={{
                        fontSize: 13,
                        color: "var(--azul-suave)",
                        margin: "4px 0 8px",
                      }}
                    >
                      {passo.porque}
                    </p>
                  )}
                  {passo.tag && <span className="mono-tag">{passo.tag}</span>}
                </div>
              </div>

              {/* A sugestão vive DENTRO do card do passo — nunca separada. */}
              {passo.lacuna && (
                <div className="r-gap">
                  <span className="dot" />
                  {passo.lacuna}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

const ponto: React.CSSProperties = {
  width: 5,
  height: 5,
  borderRadius: "50%",
  display: "inline-block",
  flexShrink: 0,
};
