"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { CategoriaProduto } from "@/lib/tipos";

const CATEGORIAS: CategoriaProduto[] = [
  "limpeza",
  "hidratacao",
  "protecao_solar",
  "tratamento",
  "esfoliacao",
  "outro",
];

export type EstadoProduto = { erro: string | null; ok?: boolean };

export async function adicionarProduto(
  _anterior: EstadoProduto,
  formData: FormData,
): Promise<EstadoProduto> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { erro: "Sua sessão expirou. Entre de novo." };

  const nome = String(formData.get("nome") ?? "").trim();
  if (!nome) return { erro: "Dê um nome ao produto." };

  const marca = String(formData.get("marca") ?? "").trim() || null;
  const categoriaBruta = String(formData.get("categoria") ?? "outro");
  const categoria = CATEGORIAS.includes(categoriaBruta as CategoriaProduto)
    ? (categoriaBruta as CategoriaProduto)
    : "outro";
  const notas = String(formData.get("notas") ?? "").trim() || null;

  const { error } = await supabase.from("produtos").insert({
    usuaria_id: user.id,
    nome,
    marca,
    categoria,
    notas,
  });

  if (error) return { erro: "Não consegui salvar o produto. Tente de novo." };

  revalidatePath("/produtos");
  return { erro: null, ok: true };
}

export async function removerProduto(id: string) {
  const supabase = await criarClienteServidor();
  await supabase.from("produtos").delete().eq("id", id);
  revalidatePath("/produtos");
}
