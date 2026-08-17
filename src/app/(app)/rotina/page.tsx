import { Azulejo } from "@/components/Azulejo";
import { criarClienteServidor } from "@/lib/supabase/server";
import { dataISO, type RotinaPasso } from "@/lib/tipos";
import { RotinaCliente } from "./RotinaCliente";

export default async function RotinaPage() {
  const supabase = await criarClienteServidor();

  const [{ data: passos }, { data: registros }] = await Promise.all([
    supabase
      .from("rotina_passos")
      .select("id, periodo, ordem, titulo, porque, tag, produto_id, lacuna")
      .order("periodo")
      .order("ordem"),
    supabase
      .from("rotina_registros")
      .select("passo_id, data, concluido")
      .gte("data", inicioDoMes()),
  ]);

  const listaPassos = (passos ?? []) as RotinaPasso[];

  // Um dia é "completa" quando todos os passos foram marcados, "lacuna" quando
  // ficou algum para trás, e nada quando a usuária não registrou nada.
  const concluidosPorDia: Record<string, string[]> = {};
  for (const r of registros ?? []) {
    if (!r.concluido) continue;
    concluidosPorDia[r.data] = [...(concluidosPorDia[r.data] ?? []), r.passo_id];
  }

  const statusPorDia: Record<string, "ok" | "gap" | "partial"> = {};
  for (const [dia, ids] of Object.entries(concluidosPorDia)) {
    statusPorDia[dia] = ids.length >= listaPassos.length ? "ok" : "gap";
  }

  return (
    <main className="tela">
      <Azulejo />

      <header className="topo" style={{ paddingTop: 34, display: "block" }}>
        <h1 style={{ fontSize: 26 }}>Minha Rotina</h1>
      </header>

      <div style={{ position: "relative", zIndex: 1 }}>
        {listaPassos.length === 0 ? (
          <p className="vazio">
            Sua rotina ainda está vazia. Ela é criada junto com a sua conta —
            se você está vendo isto, rode a migration 0003 no Supabase.
          </p>
        ) : (
          <RotinaCliente
            passos={listaPassos}
            statusPorDia={statusPorDia}
            concluidosPorDia={concluidosPorDia}
          />
        )}
      </div>
    </main>
  );
}

function inicioDoMes(): string {
  const agora = new Date();
  return dataISO(new Date(agora.getFullYear(), agora.getMonth(), 1));
}
