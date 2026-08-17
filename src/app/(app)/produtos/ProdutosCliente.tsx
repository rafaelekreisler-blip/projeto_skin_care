"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  adicionarProduto,
  removerProduto,
  type EstadoProduto,
} from "./acoes";
import { ROTULO_CATEGORIA, type Produto } from "@/lib/tipos";

const INICIAL: EstadoProduto = { erro: null };

export function ProdutosCliente({ produtos }: { produtos: Produto[] }) {
  const [estado, acao, pendente] = useActionState(adicionarProduto, INICIAL);
  const [formAberto, setFormAberto] = useState(false);
  const [removendo, iniciarRemocao] = useTransition();

  // Fecha o formulário quando o produto entra de verdade.
  useEffect(() => {
    if (estado.ok) setFormAberto(false);
  }, [estado.ok]);

  return (
    <>
      {formAberto ? (
        <form action={acao} className="card" style={{ marginBottom: 18 }}>
          {estado.erro && <p className="erro">{estado.erro}</p>}

          <div className="campo">
            <label className="mono-label" htmlFor="nome">
              produto
            </label>
            <input className="input" id="nome" name="nome" required />
          </div>

          <div className="campo">
            <label className="mono-label" htmlFor="marca">
              marca
            </label>
            <input className="input" id="marca" name="marca" />
          </div>

          <div className="campo">
            <label className="mono-label" htmlFor="categoria">
              categoria
            </label>
            <select className="input" id="categoria" name="categoria">
              {Object.entries(ROTULO_CATEGORIA).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label className="mono-label" htmlFor="notas">
              notas
            </label>
            <textarea className="input" id="notas" name="notas" rows={2} />
          </div>

          <button className="botao" type="submit" disabled={pendente}>
            {pendente ? "Salvando..." : "Adicionar"}
          </button>
          <button
            type="button"
            className="botao botao-secundario"
            style={{ marginTop: 8 }}
            onClick={() => setFormAberto(false)}
          >
            Cancelar
          </button>
        </form>
      ) : (
        <button
          className="botao"
          style={{ marginBottom: 18 }}
          onClick={() => setFormAberto(true)}
        >
          Adicionar produto
        </button>
      )}

      {produtos.length === 0 ? (
        <p className="vazio">
          Sua prateleira está vazia. Adicione o que você já usa — é assim que a
          rotina passa a fazer sentido.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {produtos.map((produto) => (
            <article key={produto.id} className="card" style={{ padding: 13 }}>
              {/* O "frasco" reaproveita o gradiente molhado do azulejo — a
                  textura assinatura em outro contexto. */}
              <div
                aria-hidden="true"
                style={{
                  height: 62,
                  borderRadius: 12,
                  marginBottom: 10,
                  background:
                    "linear-gradient(160deg, rgba(163,203,214,.92) 0%, rgba(123,175,191,.88) 55%, rgba(96,152,170,.9) 100%)",
                  border: "1px solid rgba(255,255,255,.35)",
                  boxShadow:
                    "inset 0 2px 3px rgba(255,255,255,.4), inset 0 -4px 6px rgba(10,45,60,.28)",
                }}
              />

              <h3 style={{ fontSize: 15.5, lineHeight: 1.25 }}>
                {produto.nome}
              </h3>
              {produto.marca && (
                <p
                  className="corpo"
                  style={{
                    fontSize: 12.5,
                    color: "var(--azul-suave)",
                    margin: "3px 0 8px",
                  }}
                >
                  {produto.marca}
                </p>
              )}
              <span className="mono-tag">
                {ROTULO_CATEGORIA[produto.categoria]}
              </span>

              <button
                onClick={() =>
                  iniciarRemocao(() => {
                    removerProduto(produto.id);
                  })
                }
                disabled={removendo}
                style={{
                  display: "block",
                  marginTop: 10,
                  background: "none",
                  border: "none",
                  padding: 0,
                  font: "inherit",
                  fontSize: 11.5,
                  color: "var(--azul-suave)",
                  cursor: "pointer",
                }}
              >
                Remover
              </button>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
