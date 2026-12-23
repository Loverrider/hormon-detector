import { expect, test } from "vitest";
import { dopoAccesso } from "./percorsi";

test("dopo l'accesso si torna solo dentro all'app", () => {
  for (const buono of ["/app", "/app/diario", "/app/diario?pagina=2", "/app/pasto/0b8f2a5e-1111-4222-8333-444455556666"]) {
    expect(dopoAccesso(buono)).toBe(buono);
  }
  for (const cattivo of [
    undefined, null, 7, ["/app"], "", "/", "/login", "/apple", "//evil.example", "/app//evil.example", "/app/../login",
    "https://evil.example/app", "/\\evil.example", "/app/%2e%2e", "/app\n/x", "javascript:alert(1)", `/app/${"a".repeat(300)}`,
  ]) {
    expect(dopoAccesso(cattivo)).toBe("/app");
  }
});
