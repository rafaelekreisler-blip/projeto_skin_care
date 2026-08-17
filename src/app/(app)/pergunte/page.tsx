import { Azulejo } from "@/components/Azulejo";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { ChatMensagem } from "@/lib/tipos";
import { ChatCliente } from "./ChatCliente";

export default async function PerguntePage() {
  const supabase = await criarClienteServidor();

  const { data: mensagens } = await supabase
    .from("chat_mensagens")
    .select("id, papel, conteudo, criado_em")
    .order("criado_em", { ascending: true })
    .limit(50);

  return (
    <main className="tela">
      <Azulejo />

      <header className="topo" style={{ paddingTop: 34, display: "block" }}>
        <h1 style={{ fontSize: 26 }}>Pergunte</h1>
      </header>

      <div style={{ position: "relative", zIndex: 1 }}>
        <ChatCliente historico={(mensagens ?? []) as ChatMensagem[]} />
      </div>
    </main>
  );
}
