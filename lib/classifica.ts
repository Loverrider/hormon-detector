import "server-only";
import { HORMONE_ORDER } from "./content";
import { analizza, type HormoneId } from "./engine";
import { FOODS, somma } from "./foods";
import type { Momento } from "./nutrients";

export type Posto = { id: string; nome: string; grammi: number; valore: number };
export type Classifica = Record<HormoneId, { su: Posto[]; giu: Posto[] }>;

const QUANTI = 8;
/** Sonno e recupero si giocano la sera; il resto si confronta a pranzo. */
const SERA = new Set<HormoneId>(["melatonina", "gh"]);

let pronta: Classifica | null = null;

/** Per ogni ormone, i cibi dell'archivio che lo muovono di più in una porzione: al massimo due per categoria. */
export function classifica(): Classifica {
  if (pronta) return pronta;
  const analisi = (momento: Momento) =>
    FOODS.map((food) => ({ food, a: analizza(somma([{ food, grammi: food.porzione }]), momento) }));
  const [pranzo, sera] = [analisi("pranzo"), analisi("cena")];
  pronta = Object.fromEntries(
    HORMONE_ORDER.map((id) => {
      const mossi = (SERA.has(id) ? sera : pranzo).map(({ food, a }) => ({ food, o: a.ormoni.find((x) => x.id === id)! }));
      const primi = (livello: "su" | "giu") => {
        const perCategoria = new Map<string, number>();
        return mossi
          .filter((x) => x.o.livello === livello)
          .sort((x, y) => Math.abs(y.o.valore) - Math.abs(x.o.valore) || x.food.nome.localeCompare(y.food.nome, "it"))
          .filter(({ food }) => {
            const n = (perCategoria.get(food.categoria) ?? 0) + 1;
            perCategoria.set(food.categoria, n);
            return n <= 2;
          })
          .slice(0, QUANTI)
          .map(({ food, o }) => ({ id: food.id, nome: food.nome, grammi: food.porzione, valore: o.valore }));
      };
      return [id, { su: primi("su"), giu: primi("giu") }];
    }),
  ) as Classifica;
  return pronta;
}
