import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { dopoAccesso } from "@/lib/percorsi";
import { configurato, db } from "@/lib/supabase";

const TIPI: readonly string[] = ["email", "signup", "recovery"] satisfies EmailOtpType[];

/**
 * Qui arrivano i link delle email: conferma dell'iscrizione e recupero della password.
 * `token_hash` funziona su qualunque dispositivo; `code` solo nel browser da cui è partita la richiesta.
 */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const [hash, tipo, code] = [p.get("token_hash"), p.get("type"), p.get("code")];
  let entrato = false;
  if (configurato()) {
    const { auth } = await db();
    if (hash && tipo && TIPI.includes(tipo)) entrato = !(await auth.verifyOtp({ token_hash: hash, type: tipo as EmailOtpType })).error;
    else if (code) entrato = !(await auth.exchangeCodeForSession(code)).error;
  }
  const recupero = tipo === "recovery" || p.get("next") === "/reset-password";
  if (!entrato) redirect(recupero ? "/reset-password?scaduto=1" : "/login?scaduto=1");
  redirect(recupero ? "/reset-password" : dopoAccesso(p.get("next")));
}
