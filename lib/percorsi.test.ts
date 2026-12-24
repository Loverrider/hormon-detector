import { expect, test } from "vitest";
import { CASA, dopoAccesso } from "./percorsi";

test("dopo l'accesso si torna solo dentro all'app", () => {
  for (const buono of ["/cibi", "/cibi/pizza-margherita", "/pasto?slot=cena&giorno=2026-12-24", "/diario", "/diario?giorno=2026-12-24", "/diario/0b8f2a5e-1111-4222-8333-444455556666", "/profilo/zone"]) {
    expect(dopoAccesso(buono)).toBe(buono);
  }
  for (const cattivo of [
    undefined, null, 7, ["/cibi"], "", "/", "/login", "/auth/callback", "/reset-password", "/cibiamo", "//evil.example", "/cibi//evil.example", "/cibi/../login",
    "https://evil.example/cibi", "/\\evil.example", "/cibi/%2e%2e", "/cibi\n/x", "/cibi\n", "javascript:alert(1)", `/cibi/${"a".repeat(300)}`,
  ]) {
    expect(dopoAccesso(cattivo)).toBe(CASA);
  }
});
