import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseChiave, supabaseUrl } from "@/lib/ambiente";
import { conScadenza } from "@/lib/scadenza";

/** Le sole pagine che si aprono senza accesso. Tutto il resto è chiuso, comprese le pagine che verranno. */
const APERTE = new Set(["/login", "/auth/callback", "/reset-password", "/privacy"]);

/** Rinnova la sessione e ferma chi non ha fatto l'accesso, prima che la pagina venga costruita. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const aperta = APERTE.has(pathname);

  const ferma = () => {
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return NextResponse.json(
        { errore: "La sessione è scaduta. Accedi di nuovo." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    const login = new URL("/login", request.url);
    if (pathname !== "/") login.searchParams.set("da", pathname + search);
    // 303: qualunque cosa sia stata chiesta, si riparte con una lettura della pagina di accesso.
    return NextResponse.redirect(login, 303);
  };

  const url = supabaseUrl();
  const key = supabaseChiave();
  if (!url || !key) return aperta ? NextResponse.next() : ferma();

  let risposta = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    global: { fetch: conScadenza },
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista, headers) => {
        for (const { name, value } of lista) request.cookies.set(name, value);
        risposta = NextResponse.next({ request });
        for (const { name, value, options } of lista) risposta.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(headers ?? {})) risposta.headers.set(k, v);
      },
    },
  });

  // Nessun codice fra createServerClient e getClaims: è qui che la sessione si rinnova.
  // Se la verifica fallisce o va in errore, chi chiede resta fuori.
  const dentro = await supabase.auth
    .getClaims()
    .then(({ data }) => Boolean(data?.claims?.sub))
    .catch(() => false);
  if (aperta || dentro) return risposta;

  const stop = ferma();
  for (const c of risposta.cookies.getAll()) stop.cookies.set(c);
  return stop;
}

export const config = {
  // Tutto, tranne i file del sito: codice, caratteri, immagini fisse e geometria del volto.
  matcher: ["/((?!_next/|icon\\.svg$|volto\\.(?:webp|bin)$|grana\\.png$).*)"],
};
