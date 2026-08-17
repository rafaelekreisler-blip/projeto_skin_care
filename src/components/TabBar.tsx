"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  IconeAjustes,
  IconeChevron,
  IconeConfig,
  IconePele,
  IconePergunte,
  IconeProdutos,
  IconeRotina,
  IconeSair,
  IconePerfil,
} from "./icones";

const ABAS = [
  { href: "/pele", rotulo: "Minha Pele", Icone: IconePele },
  { href: "/rotina", rotulo: "Minha Rotina", Icone: IconeRotina },
  { href: "/produtos", rotulo: "Meus Produtos", Icone: IconeProdutos },
  { href: "/pergunte", rotulo: "Pergunte", Icone: IconePergunte },
];

/**
 * Navegação de 1 nível: só a barra de baixo. A engrenagem não navega — sobe a
 * folha de Configurações de dentro da própria tab bar.
 */
export function TabBar() {
  const [folhaAberta, setFolhaAberta] = useState(false);
  const caminho = usePathname();

  return (
    <>
      <button
        className={`sheet-overlay${folhaAberta ? " open" : ""}`}
        onClick={() => setFolhaAberta(false)}
        aria-label="Fechar configurações"
        tabIndex={folhaAberta ? 0 : -1}
      />

      <div
        className={`sheet-panel${folhaAberta ? " open" : ""}`}
        role="dialog"
        aria-label="Configurações"
        aria-hidden={!folhaAberta}
      >
        <div className="sheet-handle" />

        {/* Conteúdo de Perfil e Ajustes ainda não definido — por ora a folha
            entrega só a estrutura, mais o sair (que precisa existir). */}
        <button className="sheet-item" type="button" disabled={!folhaAberta}>
          <IconePerfil />
          Perfil
          <IconeChevron className="chevron" />
        </button>

        <button className="sheet-item" type="button" disabled={!folhaAberta}>
          <IconeAjustes />
          Ajustes
          <IconeChevron className="chevron" />
        </button>

        <form action="/api/sair" method="post">
          <button
            className="sheet-item"
            type="submit"
            disabled={!folhaAberta}
            style={{ color: "var(--vinho)" }}
          >
            <IconeSair />
            Sair
          </button>
        </form>
      </div>

      <nav className="tabbar">
        {ABAS.map(({ href, rotulo, Icone }) => (
          <Link
            key={href}
            href={href}
            className={`tab${caminho === href ? " active" : ""}`}
            aria-label={rotulo}
          >
            <Icone />
            <span className="tab-dot" />
          </Link>
        ))}

        <button
          className={`tab${folhaAberta ? " active" : ""}`}
          onClick={() => setFolhaAberta((aberta) => !aberta)}
          aria-label="Configurações"
          aria-expanded={folhaAberta}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            font: "inherit",
          }}
        >
          <IconeConfig />
          <span className="tab-dot" />
        </button>
      </nav>
    </>
  );
}
