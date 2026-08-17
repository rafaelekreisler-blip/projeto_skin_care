import type { NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

/**
 * No Next 16 esta convenção se chama `proxy` (era `middleware`).
 * Roda antes de toda navegação: renova a sessão do Supabase e protege as rotas.
 */
export async function proxy(request: NextRequest) {
  return atualizarSessao(request);
}

export const config = {
  matcher: [
    /*
     * Todas as rotas, menos arquivos estáticos e imagens — esses não precisam
     * de refresh de sessão e cada chamada extra custa latência.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
