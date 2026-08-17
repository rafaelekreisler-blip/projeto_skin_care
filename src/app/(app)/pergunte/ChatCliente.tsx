"use client";

import { useEffect, useRef, useState } from "react";
import { IconeEnviar } from "@/components/icones";
import type { ChatMensagem } from "@/lib/tipos";

const SUGESTOES = [
  "Posso usar ácido e protetor no mesmo dia?",
  "Minha pele está repuxando. O que faço?",
  "Em que ordem eu passo meus produtos?",
];

type Bolha = { papel: "usuaria" | "assistente"; conteudo: string };

export function ChatCliente({ historico }: { historico: ChatMensagem[] }) {
  const [mensagens, setMensagens] = useState<Bolha[]>(
    historico.map((m) => ({ papel: m.papel, conteudo: m.conteudo })),
  );
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens, enviando]);

  async function enviar(pergunta: string) {
    const limpa = pergunta.trim();
    if (!limpa || enviando) return;

    setErro(null);
    setTexto("");
    setMensagens((antes) => [...antes, { papel: "usuaria", conteudo: limpa }]);
    setEnviando(true);

    try {
      const resposta = await fetch("/api/pergunte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: limpa }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro ?? "Não consegui responder agora.");
      } else {
        setMensagens((antes) => [
          ...antes,
          { papel: "assistente", conteudo: dados.resposta },
        ]);
      }
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 9,
          minHeight: "45vh",
          paddingBottom: 8,
        }}
      >
        {mensagens.length === 0 && (
          <div className="bubble bot">
            Oi. Me pergunta qualquer coisa sobre sua rotina — eu já conheço seus
            produtos.
          </div>
        )}

        {mensagens.map((m, i) => (
          <div
            key={i}
            className={`bubble ${m.papel === "usuaria" ? "me" : "bot"}`}
          >
            {m.conteudo}
          </div>
        ))}

        {enviando && (
          <div className="bubble bot" style={{ color: "var(--azul-suave)" }}>
            Pensando...
          </div>
        )}

        <div ref={fim} />
      </div>

      {erro && <p className="erro">{erro}</p>}

      {mensagens.length === 0 && (
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "12px 0" }}
        >
          {SUGESTOES.map((s) => (
            <button
              key={s}
              className="mood-chip"
              onClick={() => enviar(s)}
              disabled={enviando}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar(texto);
        }}
        style={{
          display: "flex",
          gap: 8,
          alignItems: "flex-end",
          position: "sticky",
          bottom: 90,
          background: "var(--bege)",
          paddingTop: 8,
        }}
      >
        <textarea
          className="input"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              enviar(texto);
            }
          }}
          placeholder="Escreva sua pergunta"
          rows={1}
          style={{ minHeight: 46, resize: "none", flex: 1 }}
        />
        <button
          type="submit"
          disabled={enviando || !texto.trim()}
          aria-label="Enviar"
          style={{
            flexShrink: 0,
            width: 46,
            height: 46,
            borderRadius: "50%",
            border: "none",
            background: "var(--vinho)",
            color: "var(--bege)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            opacity: enviando || !texto.trim() ? 0.5 : 1,
          }}
        >
          <IconeEnviar />
        </button>
      </form>
    </>
  );
}
