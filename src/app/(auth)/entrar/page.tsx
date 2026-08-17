"use client";

import Link from "next/link";
import { useActionState } from "react";
import { entrar, type EstadoForm } from "../acoes";
import { Azulejo } from "@/components/Azulejo";

const INICIAL: EstadoForm = { erro: null };

export default function EntrarPage() {
  const [estado, acao, pendente] = useActionState(entrar, INICIAL);

  return (
    <main className="tela" style={{ paddingBottom: 32 }}>
      <Azulejo />

      <div style={{ position: "relative", paddingTop: 72 }}>
        <h1 style={{ fontSize: 30, marginBottom: 8 }}>Que bom te ver.</h1>
        <p className="corpo" style={{ color: "var(--azul-suave)", marginTop: 0 }}>
          Entre para continuar sua rotina.
        </p>

        <form action={acao} style={{ marginTop: 28 }}>
          {estado.erro && <p className="erro">{estado.erro}</p>}

          <div className="campo">
            <label className="mono-label" htmlFor="email">
              e-mail
            </label>
            <input
              className="input"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </div>

          <div className="campo">
            <label className="mono-label" htmlFor="senha">
              senha
            </label>
            <input
              className="input"
              id="senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>

          <button className="botao" type="submit" disabled={pendente}>
            {pendente ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p
          className="corpo"
          style={{ fontSize: 14, textAlign: "center", marginTop: 22 }}
        >
          Ainda não tem conta?{" "}
          <Link href="/cadastro" style={{ color: "var(--vinho)" }}>
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}
