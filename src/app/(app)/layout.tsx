import { redirect } from "next/navigation";
import { TabBar } from "@/components/TabBar";
import { criarClienteServidor } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // O middleware já barra quem não está autenticado; isto é a segunda tranca,
  // para nenhuma query das telas rodar com user nulo.
  if (!user) redirect("/entrar");

  return (
    <>
      {children}
      <TabBar />
    </>
  );
}
