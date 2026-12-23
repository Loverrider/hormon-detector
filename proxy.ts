import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/** Rinnova la sessione e tiene fuori da /app chi non ha fatto l'accesso. */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const protetta = request.nextUrl.pathname.startsWith("/app");
  const alLogin = () => NextResponse.redirect(new URL("/login", request.url));
  if (!url || !key) return protetta ? alLogin() : NextResponse.next();

  let risposta = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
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
  const { data } = await supabase.auth.getClaims();
  if (protetta && !data?.claims) {
    const r = alLogin();
    for (const c of risposta.cookies.getAll()) r.cookies.set(c);
    return r;
  }
  return risposta;
}

export const config = {
  matcher: ["/app/:path*", "/login", "/ormoni", "/api/:path*"],
};
