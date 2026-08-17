"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { dataISO, type HumorPele } from "@/lib/tipos";

const HUMORES: HumorPele[] = [
  "otima",
  "normal",
  "sensivel",
  "oleosa",
  "ressecada",
];

export type EstadoCheckin = { erro: string | null };

/**
 * Registra (ou reescreve) o check-in de hoje. É um upsert porque a tarjinha
 * compacta reabre o card para editar — e o schema garante um registro por dia.
 */
export async function registrarCheckin(
  _anterior: EstadoCheckin,
  formData: FormData,
): Promise<EstadoCheckin> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { erro: "Sua sessão expirou. Entre de novo." };

  const humorBruto = String(formData.get("humor") ?? "");
  const humor = HUMORES.includes(humorBruto as HumorPele)
    ? (humorBruto as HumorPele)
    : null;
  const nota = String(formData.get("nota") ?? "").trim() || null;
  const checkpointBruto = String(formData.get("checkpoint_dia") ?? "");
  const checkpointDia = checkpointBruto ? Number(checkpointBruto) : null;

  if (!humor && !nota) {
    return { erro: "Escolha como está sua pele ou escreva um comentário." };
  }

  const foto = formData.get("foto");
  let fotoPath: string | null = null;

  if (foto instanceof File && foto.size > 0) {
    if (foto.size > 5 * 1024 * 1024) {
      return { erro: "A foto precisa ter no máximo 5 MB." };
    }

    const extensao = foto.name.split(".").pop()?.toLowerCase() ?? "jpg";
    // Primeiro segmento = id da usuária: é o que a policy de storage confere.
    const caminho = `${user.id}/${dataISO(new Date())}-${Date.now()}.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("diario-pele")
      .upload(caminho, foto, { upsert: true });

    if (erroUpload) {
      return { erro: "Não consegui subir a foto. Tente de novo." };
    }
    fotoPath = caminho;
  }

  const registro: Record<string, unknown> = {
    usuaria_id: user.id,
    data: dataISO(new Date()),
    humor,
    nota,
    checkpoint_dia: checkpointDia,
  };

  // Só sobrescreve a foto quando veio uma nova — editar o comentário não pode
  // apagar a foto de antes.
  if (fotoPath) registro.foto_path = fotoPath;

  const { error } = await supabase
    .from("diario_entradas")
    .upsert(registro, { onConflict: "usuaria_id,data" });

  if (error) {
    return { erro: "Não consegui salvar seu registro. Tente de novo." };
  }

  revalidatePath("/pele");
  return { erro: null };
}
