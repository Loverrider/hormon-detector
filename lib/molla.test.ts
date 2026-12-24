import { expect, test } from "vitest";
import { avanza, deforma, elastico, ferma } from "./molla";

test("la molla arriva alla meta e si ferma, con un rimbalzo appena accennato", () => {
  let m = { x: 0, v: 0 };
  let massimo = 0;
  let t = 0;
  for (; t < 2 && !ferma(m, 3); t += 1 / 60) {
    m = avanza(m, 3, 1 / 60);
    massimo = Math.max(massimo, m.x);
  }
  expect(ferma(m, 3)).toBe(true);
  expect(t).toBeLessThan(0.8);
  expect(massimo).toBeGreaterThan(3);
  expect(massimo).toBeLessThan(3.2);
});

test("a 60 e a 120 Hz il percorso è lo stesso", () => {
  let [a, b] = [{ x: 0, v: 5 }, { x: 0, v: 5 }];
  for (let i = 0; i < 6; i++) a = avanza(a, 2, 1 / 60);
  for (let i = 0; i < 12; i++) b = avanza(b, 2, 1 / 120);
  expect(a.x).toBeCloseTo(b.x, 2);
});

test("oltre i bordi l'elastico resiste e non supera mai il limite", () => {
  expect(elastico(2.3, 0, 4)).toBe(2.3);
  expect(elastico(5, 0, 4)).toBeGreaterThan(4.2);
  expect(elastico(40, 0, 4)).toBeLessThan(4.42);
  expect(elastico(-40, 0, 4)).toBeGreaterThan(-0.42);
  expect(elastico(-1, 0, 4)).toBeCloseTo(-(elastico(5, 0, 4) - 4), 6);
});

test("la goccia si deforma con la velocità, fino a 1,14 per 0,90", () => {
  expect(deforma(0)).toEqual({ sx: 1, sy: 1 });
  const d = deforma(-500);
  expect(d.sx).toBeCloseTo(1.14);
  expect(d.sy).toBeCloseTo(0.9);
  expect(deforma(4).sx).toBeLessThan(1.14);
});
