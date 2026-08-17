"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Marca ou desmarca um passo da rotina num dia. */
export async function alternarPasso(passoId: string, data: string) {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const { data: existente } = await supabase
    .from("rotina_registros")
    .select("id, concluido")
    .eq("passo_id", passoId)
    .eq("data", data)
    .maybeSingle();

  if (existente) {
    await supabase
      .from("rotina_registros")
      .update({ concluido: !existente.concluido })
      .eq("id", existente.id);
  } else {
    await supabase.from("rotina_registros").insert({
      usuaria_id: user.id,
      passo_id: passoId,
      data,
      concluido: true,
    });
  }

  revalidatePath("/rotina");
  revalidatePath("/pele");
}
