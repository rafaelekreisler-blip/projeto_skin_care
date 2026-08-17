import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { ROTULO_CATEGORIA, ROTULO_HUMOR } from "@/lib/tipos";

/**
 * O app é um assistente pessoal, nunca uma "IA dermatologista". O prompt
 * carrega essa fronteira explicitamente porque é uma decisão de produto, não
 * só de tom.
 */
const SISTEMA = `Você é o copiloto de skincare de uma mulher no Brasil. Fale português brasileiro.

Quem você é:
- Um assistente pessoal que ajuda a organizar e entender a rotina de skincare dela.
- Caloroso e direto. Nunca clínico-frio, nunca bajulador, nunca raso.
- Organizado, como uma prateleira de banheiro arrumada.

Limites que você não cruza:
- Você não é dermatologista e não diagnostica. Diante de sinais de algo que pede um profissional (lesão que muda, dor, reação forte, suspeita de alergia), diga isso com clareza e sem drama, e recomende procurar um dermatologista.
- Não prometa resultado garantido nem prazo exato.
- Não invente ingrediente, concentração ou estudo. Se não souber, diga que não sabe.

Como responder:
- Curto. Duas ou três frases resolvem quase tudo. Só se alongue se ela pedir detalhe.
- Explique o "porquê" junto com o "o quê" — é isso que faz ela decidir sozinha depois.
- Sugira comprar algo só quando existir uma lacuna real na rotina dela, e diga qual lacuna é. Nunca empurre produto solto.
- Use o que você sabe da rotina e dos produtos dela em vez de dar conselho genérico.`;

export async function POST(request: Request) {
  const chave = process.env.ANTHROPIC_API_KEY;
  if (!chave) {
    return NextResponse.json(
      { erro: "O chat ainda não está configurado (falta ANTHROPIC_API_KEY)." },
      { status: 503 },
    );
  }

  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ erro: "Sessão expirada." }, { status: 401 });
  }

  const { pergunta } = (await request.json()) as { pergunta?: unknown };
  const texto = typeof pergunta === "string" ? pergunta.trim() : "";

  if (!texto) {
    return NextResponse.json({ erro: "Pergunta vazia." }, { status: 400 });
  }
  if (texto.length > 2000) {
    return NextResponse.json({ erro: "Pergunta longa demais." }, { status: 400 });
  }

  // Contexto real da usuária: sem isso o chat vira conselho genérico de blog.
  const [{ data: perfil }, { data: produtos }, { data: passos }, { data: pele }] =
    await Promise.all([
      supabase.from("profiles").select("nome, tipo_pele, preocupacoes").eq("id", user.id).single(),
      supabase.from("produtos").select("nome, marca, categoria").eq("em_uso", true).limit(30),
      supabase.from("rotina_passos").select("periodo, ordem, titulo, lacuna").order("periodo").order("ordem"),
      supabase.from("diario_entradas").select("data, humor, nota").order("data", { ascending: false }).limit(5),
    ]);

  const contexto = [
    perfil?.tipo_pele ? `Tipo de pele: ${perfil.tipo_pele}.` : null,
    perfil?.preocupacoes?.length
      ? `Preocupações: ${perfil.preocupacoes.join(", ")}.`
      : null,
    produtos?.length
      ? `Produtos em uso: ${produtos
          .map(
            (p) =>
              `${p.nome}${p.marca ? ` (${p.marca})` : ""} — ${ROTULO_CATEGORIA[p.categoria as keyof typeof ROTULO_CATEGORIA] ?? p.categoria}`,
          )
          .join("; ")}.`
      : "Ela ainda não cadastrou produtos.",
    passos?.length
      ? `Rotina atual: ${passos
          .map(
            (p) =>
              `${p.periodo === "manha" ? "manhã" : "noite"} ${p.ordem}. ${p.titulo}${p.lacuna ? ` [lacuna: ${p.lacuna}]` : ""}`,
          )
          .join("; ")}.`
      : null,
    pele?.length
      ? `Últimos registros de pele: ${pele
          .map(
            (r) =>
              `${r.data}${r.humor ? ` — ${ROTULO_HUMOR[r.humor as keyof typeof ROTULO_HUMOR]}` : ""}${r.nota ? `: ${r.nota}` : ""}`,
          )
          .join("; ")}.`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  // Histórico recente, para a conversa ter memória de curto prazo.
  const { data: anteriores } = await supabase
    .from("chat_mensagens")
    .select("papel, conteudo")
    .order("criado_em", { ascending: false })
    .limit(10);

  const historico = (anteriores ?? [])
    .reverse()
    .map((m) => ({
      role: m.papel === "usuaria" ? ("user" as const) : ("assistant" as const),
      content: m.conteudo,
    }));

  const anthropic = new Anthropic({ apiKey: chave });

  let resposta: string;
  try {
    const mensagem = await anthropic.messages.create({
      model: "claude-opus-5",
      max_tokens: 1024,
      system: [
        { type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } },
        { type: "text", text: `Sobre ela agora:\n${contexto}` },
      ],
      messages: [...historico, { role: "user", content: texto }],
    });

    // Um refusal chega como HTTP 200 com content vazio — ler content[0] direto
    // quebraria aqui.
    if (mensagem.stop_reason === "refusal") {
      resposta =
        "Essa eu prefiro não responder. Se for algo que está te preocupando de verdade na pele, vale falar com um dermatologista.";
    } else {
      resposta =
        mensagem.content.find((b) => b.type === "text")?.text?.trim() ??
        "Não consegui formular uma resposta agora. Pode perguntar de outro jeito?";
    }
  } catch {
    return NextResponse.json(
      { erro: "Não consegui responder agora. Tente de novo em instantes." },
      { status: 502 },
    );
  }

  // Só grava depois de ter as duas pontas, para não deixar pergunta órfã no
  // histórico se a chamada falhar.
  await supabase.from("chat_mensagens").insert([
    { usuaria_id: user.id, papel: "usuaria", conteudo: texto },
    { usuaria_id: user.id, papel: "assistente", conteudo: resposta },
  ]);

  return NextResponse.json({ resposta });
}
