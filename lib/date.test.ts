import { expect, test } from "vitest";
import { daRoma, eGiorno, giornoBreve, settimana, spostaGiorno } from "./date";

test("l'ora di Roma diventa l'istante giusto, anche con l'ora legale", () => {
  expect(daRoma("2026-12-24", "13:05").toISOString()).toBe("2026-12-24T12:05:00.000Z");
  expect(daRoma("2026-07-10", "00:30").toISOString()).toBe("2026-07-09T22:30:00.000Z");
  expect(daRoma("2026-03-29", "12:00").toISOString()).toBe("2026-03-29T10:00:00.000Z"); // il giorno del cambio
  expect(daRoma("2026-10-25", "00:15").toISOString()).toBe("2026-10-24T22:15:00.000Z");
});

test("settimane e giorni", () => {
  expect(settimana("2026-12-24")).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(settimana("2026-12-27")[0]).toBe("2026-12-21");
  expect(spostaGiorno("2027-01-01", -1)).toBe("2026-12-31");
  expect(giornoBreve("2026-12-24")).toBe("Giovedì 24");
});

test("un giorno scritto male non passa", () => {
  expect(eGiorno("2026-12-24")).toBe(true);
  for (const x of ["2026-02-30", "2026-13-01", "24/12/2026", "2026-1-1", "", null, "2026-12-24T00:00"]) expect(eGiorno(x)).toBe(false);
});
