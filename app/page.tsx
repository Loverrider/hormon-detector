import { redirect } from "next/navigation";
import { CASA } from "@/lib/percorsi";

export default function Inizio() {
  redirect(CASA);
}
