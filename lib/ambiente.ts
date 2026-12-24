import "server-only";

/**
 * Le variabili si leggono quando servono e solo sul server: nessuna finisce nel codice del browser,
 * nemmeno quelle che Supabase chiama NEXT_PUBLIC_. Il browser non parla mai con il database.
 */
const leggi = (nome: string): string => process.env[nome] ?? "";

export const supabaseUrl = () => leggi("NEXT_PUBLIC_SUPABASE_URL");
export const supabaseChiave = () => leggi("NEXT_PUBLIC_SUPABASE_ANON_KEY");
export const configurato = () => Boolean(supabaseUrl() && supabaseChiave());

/**
 * L'indirizzo del sito, per i link nelle email. Mai quello scritto nella richiesta: chi la manda
 * potrebbe metterci il suo e ricevere il link di recupero di un altro.
 */
export function sito(): string {
  const scelto = leggi("NEXT_PUBLIC_SITE_URL");
  if (scelto) return scelto.replace(/\/$/, "");
  const vercel = leggi("VERCEL_ENV") === "production" ? leggi("VERCEL_PROJECT_PRODUCTION_URL") : leggi("VERCEL_BRANCH_URL") || leggi("VERCEL_URL");
  return vercel ? `https://${vercel}` : `http://localhost:${leggi("PORT") || 3000}`;
}
