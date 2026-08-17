import { Azulejo } from "@/components/Azulejo";
import { criarClienteServidor } from "@/lib/supabase/server";
import {
  dataCurta,
  dataISO,
  diasDesde,
  gradeDoMes,
  nomeDoMes,
  ROTULO_HUMOR,
  saudacao,
  type Checkpoint,
  type DiarioEntrada,
  type InsightPele,
  type RotinaEvento,
} from "@/lib/tipos";
import { CardCheckin } from "./CardCheckin";
import { Insights } from "./Insights";

export default async function PelePage() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const hoje = dataISO(new Date());

  const [
    { data: perfil },
    { data: entradas },
    { data: eventos },
    { data: insights },
    { data: checkpoints },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("nome, criado_em")
      .eq("id", user!.id)
      .single(),
    supabase
      .from("diario_entradas")
      .select("id, data, humor, nota, foto_path, checkpoint_dia, criado_em")
      .order("data", { ascending: false })
      .limit(60),
    supabase.from("rotina_eventos").select("id, tipo, data, descricao"),
    supabase.from("insights_pele").select("id, texto, ordem").order("ordem"),
    supabase.from("checkpoints").select("dia, pergunta"),
  ]);

  const historico = (entradas ?? []) as DiarioEntrada[];
  const registroDeHoje = historico.find((e) => e.data === hoje) ?? null;

  // Em que "dia N" da jornada a usuária está — contado do cadastro.
  const diaAtual = perfil?.criado_em ? diasDesde(perfil.criado_em) : 0;
  const checkpointDeHoje =
    ((checkpoints ?? []) as Checkpoint[]).find((c) => c.dia === diaAtual) ??
    null;

  // Um dia pode ter mais de um pontinho (ex.: registrou feedback e ajustou a
  // rotina no mesmo dia).
  const pontosPorDia = new Map<string, string[]>();
  for (const e of historico) {
    pontosPorDia.set(e.data, [...(pontosPorDia.get(e.data) ?? []), "feedback"]);
  }
  for (const ev of (eventos ?? []) as RotinaEvento[]) {
    pontosPorDia.set(ev.data, [...(pontosPorDia.get(ev.data) ?? []), ev.tipo]);
  }

  return (
    <main className="tela">
      <Azulejo />

      <header className="topo" style={{ paddingTop: 34, display: "block" }}>
        <h1 style={{ fontSize: 28 }}>
          {saudacao()}
          {perfil?.nome ? `, ${perfil.nome}` : ""}.
        </h1>
      </header>

      <div style={{ position: "relative", zIndex: 1 }}>
        <CardCheckin
          registroDeHoje={registroDeHoje}
          checkpointDia={checkpointDeHoje?.dia ?? null}
          perguntaCheckpoint={checkpointDeHoje?.pergunta ?? null}
        />

        <Insights insights={(insights ?? []) as InsightPele[]} />

        <section>
          <p className="mono-label" style={{ marginBottom: 10 }}>
            {nomeDoMes()}
          </p>

          <div className="cal-grid">
            {["d", "s", "t", "q", "q", "s", "s"].map((letra, i) => (
              <span
                key={i}
                className="mono-label"
                style={{ textAlign: "center", fontSize: 9.5 }}
              >
                {letra}
              </span>
            ))}

            {gradeDoMes().map((celula) => {
              const pontos = pontosPorDia.get(celula.data) ?? [];
              return (
                <div
                  key={celula.data}
                  className={[
                    "cal-dia",
                    celula.doMes ? "" : "fora",
                    celula.hoje ? "hoje" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span style={{ opacity: celula.futuro ? 0.4 : 1 }}>
                    {celula.dia}
                  </span>
                  <span className="cal-dots">
                    {/* No máximo 2 pontinhos por dia, como no design. */}
                    {pontos.slice(0, 2).map((tipo, i) => (
                      <span key={i} className={`d ${tipo}`} />
                    ))}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legenda sempre visível — nunca escondida. */}
          <div className="cal-legenda">
            <span>
              <i style={{ ...pontoLegenda, background: "var(--azul-marinho)" }} />{" "}
              feedback
            </span>
            <span>
              <i style={{ ...pontoLegenda, background: "var(--vinho)" }} /> nova
              rotina
            </span>
            <span>
              <i
                style={{
                  ...pontoLegenda,
                  background: "var(--azul-claro)",
                  border: "1px solid var(--azul-marinho)",
                }}
              />{" "}
              ajuste
            </span>
          </div>
        </section>

        <section style={{ marginTop: 26 }}>
          <p className="mono-label" style={{ marginBottom: 10 }}>
            histórico
          </p>

          {historico.length === 0 ? (
            <p className="vazio">
              Seus registros aparecem aqui assim que você começar.
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              {historico.map((e) => (
                <article key={e.id} className="card" style={{ padding: 14 }}>
                  <p className="mono-label" style={{ marginBottom: 5 }}>
                    {dataCurta(e.data)}
                    {e.checkpoint_dia ? ` · checkpoint dia ${e.checkpoint_dia}` : ""}
                  </p>
                  {e.humor && (
                    <span className="mono-tag">{ROTULO_HUMOR[e.humor]}</span>
                  )}
                  {e.nota && (
                    <p
                      className="corpo"
                      style={{ fontSize: 13.5, margin: "8px 0 0" }}
                    >
                      {e.nota}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const pontoLegenda: React.CSSProperties = {
  width: 5,
  height: 5,
  borderRadius: "50%",
  display: "inline-block",
  flexShrink: 0,
};
