"use client";

import { useActionState, useRef, useState } from "react";
import { registrarCheckin, type EstadoCheckin } from "./acoes";
import { IconeCheck, IconeFoto } from "@/components/icones";
import { HUMORES, type DiarioEntrada, type HumorPele } from "@/lib/tipos";

const INICIAL: EstadoCheckin = { erro: null };

/**
 * Card de check-in do dia. Depois de registrar, colapsa numa tarjinha
 * compacta — o calendário e o histórico sobem para ocupar o espaço, porque
 * não faz sentido a pergunta continuar tomando tela depois de respondida.
 */
export function CardCheckin({
  registroDeHoje,
  checkpointDia,
  perguntaCheckpoint,
}: {
  registroDeHoje: DiarioEntrada | null;
  checkpointDia: number | null;
  perguntaCheckpoint: string | null;
}) {
  const [estado, acao, pendente] = useActionState(registrarCheckin, INICIAL);
  const [humor, setHumor] = useState<HumorPele | null>(
    registroDeHoje?.humor ?? null,
  );
  const [nomeFoto, setNomeFoto] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const inputFoto = useRef<HTMLInputElement>(null);

  const jaRegistrou = registroDeHoje !== null && !estado.erro;
  const colapsado = jaRegistrou && !editando;

  if (colapsado) {
    return (
      <button className="checkin-feito" onClick={() => setEditando(true)}>
        <IconeCheck />
        <span>
          Você já registrou sua pele hoje.
          <br />
          <span style={{ color: "var(--azul-suave)", fontSize: 12 }}>
            Toque para editar.
          </span>
        </span>
      </button>
    );
  }

  // Em dia de checkpoint mostra a tag e a pergunta do checkpoint no lugar da
  // pergunta padrão — nunca as duas juntas.
  const ehCheckpoint = checkpointDia !== null && perguntaCheckpoint !== null;

  return (
    <form action={acao} className="card">
      {ehCheckpoint && (
        <p className="checkin-tag">CHECKPOINT · DIA {checkpointDia}</p>
      )}

      <h2 style={{ fontSize: 19 }}>
        {ehCheckpoint ? perguntaCheckpoint : "Como está sua pele hoje?"}
      </h2>

      {estado.erro && (
        <p className="erro" style={{ marginTop: 10, marginBottom: 0 }}>
          {estado.erro}
        </p>
      )}

      <input type="hidden" name="humor" value={humor ?? ""} />
      {ehCheckpoint && (
        <input type="hidden" name="checkpoint_dia" value={checkpointDia} />
      )}

      <div className="mood-lista">
        {HUMORES.map(({ valor, rotulo }) => (
          <button
            key={valor}
            type="button"
            className={`mood-chip${humor === valor ? " active" : ""}`}
            aria-pressed={humor === valor}
            onClick={() => setHumor(humor === valor ? null : valor)}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <label className={`photo-upload${nomeFoto ? " filled" : ""}`}>
        <IconeFoto />
        {nomeFoto ?? "Adicionar uma foto (opcional)"}
        <input
          ref={inputFoto}
          type="file"
          name="foto"
          accept="image/*"
          hidden
          onChange={(e) => setNomeFoto(e.target.files?.[0]?.name ?? null)}
        />
      </label>

      <textarea
        className="comment-box"
        name="nota"
        placeholder="Quer contar mais alguma coisa?"
        defaultValue={registroDeHoje?.nota ?? ""}
      />

      <button className="btn-registrar" type="submit" disabled={pendente}>
        {pendente ? "Registrando..." : "Registrar"}
      </button>
    </form>
  );
}
