/** Espelha o schema em supabase/migrations. Mantenha os dois em sincronia. */

export type PeriodoRotina = "manha" | "noite";

export type CategoriaProduto =
  | "limpeza"
  | "hidratacao"
  | "protecao_solar"
  | "tratamento"
  | "esfoliacao"
  | "outro";

export type PapelMensagem = "usuaria" | "assistente";

export type HumorPele =
  | "otima"
  | "normal"
  | "sensivel"
  | "oleosa"
  | "ressecada";

export type TipoEventoRotina = "nova" | "ajuste";

/** Ordem dos chips no card de check-in, como validado no design system. */
export const HUMORES: { valor: HumorPele; rotulo: string }[] = [
  { valor: "otima", rotulo: "Ótima" },
  { valor: "normal", rotulo: "Normal" },
  { valor: "sensivel", rotulo: "Sensível" },
  { valor: "oleosa", rotulo: "Oleosa" },
  { valor: "ressecada", rotulo: "Ressecada" },
];

export const ROTULO_HUMOR: Record<HumorPele, string> = {
  otima: "Ótima",
  normal: "Normal",
  sensivel: "Sensível",
  oleosa: "Oleosa",
  ressecada: "Ressecada",
};

export const ROTULO_CATEGORIA: Record<CategoriaProduto, string> = {
  limpeza: "limpeza",
  hidratacao: "hidratação",
  protecao_solar: "proteção solar",
  tratamento: "tratamento",
  esfoliacao: "esfoliação",
  outro: "outro",
};

export type Produto = {
  id: string;
  nome: string;
  marca: string | null;
  categoria: CategoriaProduto;
  notas: string | null;
  em_uso: boolean;
  criado_em: string;
};

export type RotinaPasso = {
  id: string;
  periodo: PeriodoRotina;
  ordem: number;
  titulo: string;
  porque: string | null;
  tag: string | null;
  produto_id: string | null;
  lacuna: string | null;
};

export type RotinaRegistro = {
  id: string;
  passo_id: string;
  data: string;
  concluido: boolean;
};

export type DiarioEntrada = {
  id: string;
  data: string;
  humor: HumorPele | null;
  nota: string | null;
  foto_path: string | null;
  checkpoint_dia: number | null;
  criado_em: string;
};

export type RotinaEvento = {
  id: string;
  tipo: TipoEventoRotina;
  data: string;
  descricao: string | null;
};

export type InsightPele = {
  id: string;
  texto: string;
  ordem: number;
};

export type Checkpoint = {
  dia: number;
  pergunta: string;
};

export type ChatMensagem = {
  id: string;
  papel: PapelMensagem;
  conteudo: string;
  criado_em: string;
};

/** `YYYY-MM-DD` no fuso local — `toISOString()` usaria UTC e erraria o dia. */
export function dataISO(d: Date): string {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/** Saudação por horário, como na home validada. */
export function saudacao(agora = new Date()): string {
  const h = agora.getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

/** Dias inteiros entre duas datas — usado para saber em que "dia N" a usuária está. */
export function diasDesde(inicio: string | Date, agora = new Date()): number {
  const d = typeof inicio === "string" ? new Date(inicio) : inicio;
  const umDia = 1000 * 60 * 60 * 24;
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const b = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
  return Math.floor((b - a) / umDia);
}

export type CelulaCalendario = {
  data: string;
  dia: number;
  doMes: boolean;
  hoje: boolean;
  futuro: boolean;
};

/**
 * Grade do mês começando no domingo, completada com os dias vizinhos para
 * fechar as semanas.
 */
export function gradeDoMes(referencia = new Date()): CelulaCalendario[] {
  const ano = referencia.getFullYear();
  const mes = referencia.getMonth();
  const hojeISO = dataISO(new Date());

  const primeiro = new Date(ano, mes, 1);
  const inicio = new Date(ano, mes, 1 - primeiro.getDay());

  const celulas: CelulaCalendario[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    const iso = dataISO(d);
    celulas.push({
      data: iso,
      dia: d.getDate(),
      doMes: d.getMonth() === mes,
      hoje: iso === hojeISO,
      futuro: iso > hojeISO,
    });
    // Para de gerar assim que fecha a semana que contém o fim do mês.
    if (i >= 27 && d.getMonth() !== mes && d.getDay() === 6) break;
  }
  return celulas;
}

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function nomeDoMes(d = new Date()): string {
  return MESES[d.getMonth()];
}

/** "16 de agosto" — data curta para o histórico. */
export function dataCurta(iso: string): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return `${d.getDate()} de ${MESES[d.getMonth()]}`;
}
