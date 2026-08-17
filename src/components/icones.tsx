/* Ícones das 5 abas + utilitários. Traço fino, herdando currentColor. */

type Props = { className?: string; width?: number; height?: number };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Minha Pele (home) — relógio-gráfico: a pele ao longo do tempo. */
export function IconePele(p: Props) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

/** Minha Rotina — casa/prateleira. */
export function IconeRotina(p: Props) {
  return (
    <svg {...base} {...p}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}

/** Meus Produtos — frasco. */
export function IconeProdutos(p: Props) {
  return (
    <svg {...base} {...p}>
      <path d="M10 3h4v3.2l2.2 2.4a3 3 0 0 1 .8 2V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8.4a3 3 0 0 1 .8-2L10 6.2Z" />
      <path d="M7.4 13h9.2" />
    </svg>
  );
}

/** Pergunte — balão de chat. */
export function IconePergunte(p: Props) {
  return (
    <svg {...base} {...p}>
      <path d="M20.5 12.5c0 4-3.8 7.2-8.5 7.2a9.8 9.8 0 0 1-2.9-.43L4 21l1.4-3.7a6.9 6.9 0 0 1-1.9-4.8c0-4 3.8-7.2 8.5-7.2s8.5 3.2 8.5 7.2Z" />
    </svg>
  );
}

/** Configurações — engrenagem padrão. */
export function IconeConfig(p: Props) {
  return (
    <svg {...base} strokeWidth={1.8} {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function IconePerfil(p: Props) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c0-3.3 3.1-5.6 7-5.6s7 2.3 7 5.6" />
    </svg>
  );
}

export function IconeAjustes(p: Props) {
  return (
    <svg {...base} {...p}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  );
}

export function IconeChevron(p: Props) {
  return (
    <svg {...base} width={16} height={16} {...p}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function IconeVoltar(p: Props) {
  return (
    <svg {...base} width={20} height={20} {...p}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function IconeSair(p: Props) {
  return (
    <svg {...base} {...p}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 8 6 12l4 4" />
      <path d="M6 12h9" />
    </svg>
  );
}

export function IconeEnviar(p: Props) {
  return (
    <svg {...base} width={19} height={19} {...p}>
      <path d="M4.5 12h13" />
      <path d="M12.5 6.5 18.5 12l-6 5.5" />
    </svg>
  );
}

export function IconeFoto(p: Props) {
  return (
    <svg {...base} width={17} height={17} {...p}>
      <rect x="3" y="5.5" width="18" height="14" rx="3" />
      <circle cx="12" cy="12.5" r="3.2" />
      <path d="M8 5.5 9.2 3h5.6l1.2 2.5" />
    </svg>
  );
}

export function IconeCheck(p: Props) {
  return (
    <svg {...base} width={17} height={17} {...p}>
      <path d="M4.5 12.5 9.5 17.5 19.5 7" />
    </svg>
  );
}

export function IconeSol(p: Props) {
  return (
    <svg {...base} width={17} height={17} {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </svg>
  );
}

export function IconeLua(p: Props) {
  return (
    <svg {...base} width={17} height={17} {...p}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}
