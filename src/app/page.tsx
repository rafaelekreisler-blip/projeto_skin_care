import { redirect } from "next/navigation";

// O middleware decide entre /pele e /entrar conforme a sessão.
export default function Home() {
  redirect("/pele");
}
