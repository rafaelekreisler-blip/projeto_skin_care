"use client";

import Link from "next/link";
import { useActionState } from "react";
import { cadastrar, type EstadoForm } from "../acoes";
import { Azulejo } from "@/components/Azulejo";

const INICIAL: EstadoForm = { erro: null };

export default function CadastroPage() {
  const [estado, acao, pendente] = useActionState(cadastrar, INICIAL);

  return (
    <main className="tela" style={{ paddingBottom: 32 }}>
      <Azulejo />

      <div style={{ position: "relative", paddingTop: 72 }}>
        <h1 style={{ fontSize: 30, marginBottom: 8 }}>Vamos começar.</h1>
        <p className="corpo" style={{ color: "var(--azul-suave)", marginTop: 0 }}>
          Sua rotina de skincare, organizada.
        </p>

        <form action={acao} style={{ marginTop: 28 }}>
          {estado.erro && <p className="erro">{estado.erro}</p>}
          {estado.aviso && (
            <p className="corpo" style={{ fontSize: 14 }}>
              {estado.aviso}
            </p>
          )}

          <div className="campo">
            <label className="mono-label" htmlFor="nome">
              como te chamamos
            </label>
            <input
              className="input"
              id="nome"
              name="nome"
              type="text"
              autoComplete="given-name"
              required
            />
          </div>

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
              autoComplete="new-password"
              minLength={8}
              required
            />
            <span style={{ fontSize: 12, color: "var(--azul-suave)" }}>
              Pelo menos 8 caracteres.
            </span>
          </div>

          <button className="botao" type="submit" disabled={pendente}>
            {pendente ? "Criando..." : "Criar conta"}
          </button>
        </form>

        <p
          className="corpo"
          style={{ fontSize: 14, textAlign: "center", marginTop: 22 }}
        >
          Já tem conta?{" "}
          <Link href="/entrar" style={{ color: "var(--vinho)" }}>
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
