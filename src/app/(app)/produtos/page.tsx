import { Azulejo } from "@/components/Azulejo";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Produto } from "@/lib/tipos";
import { ProdutosCliente } from "./ProdutosCliente";

export default async function ProdutosPage() {
  const supabase = await criarClienteServidor();

  const { data: produtos } = await supabase
    .from("produtos")
    .select("id, nome, marca, categoria, notas, em_uso, criado_em")
    .order("criado_em", { ascending: false });

  return (
    <main className="tela">
      <Azulejo />

      <header className="topo" style={{ paddingTop: 34, display: "block" }}>
        <h1 style={{ fontSize: 26 }}>Meus Produtos</h1>
      </header>

      <div style={{ position: "relative", zIndex: 1 }}>
        <ProdutosCliente produtos={(produtos ?? []) as Produto[]} />
      </div>
    </main>
  );
}
