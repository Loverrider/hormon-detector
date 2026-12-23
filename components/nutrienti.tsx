import { colore, num } from "@/lib/colore";
import { RIFERIMENTI } from "@/lib/content";
import type { Nutrients } from "@/lib/nutrients";

/** Un terzo del totale giornaliero è la quota normale di un pasto. */
function valenza(quota: number, tipo: "max" | "min") {
  if (tipo === "min") return quota >= 0.3 ? 70 : quota >= 0.15 ? 0 : -40;
  return quota <= 0.33 ? 40 : quota <= 0.5 ? 0 : quota <= 0.8 ? -50 : -100;
}

export function Nutrienti({ n }: { n: Nutrients }) {
  const altri = [
    ["Calorie", `${num(n.kcal)} kcal`],
    ["Carboidrati", `${num(n.carbs)} g`],
    ["Grassi", `${num(n.fat)} g`],
    ["Magnesio", `${num(n.magnesium)} mg`],
    ["Vitamina C", `${num(n.vitaminC)} mg`],
    ["Vitamina D", `${num(n.vitaminD, 1)} µg`],
    ...(n.caffeine >= 1 ? [["Caffeina", `${num(n.caffeine)} mg`]] : []),
    ...(n.alcohol >= 0.5 ? [["Alcol", `${num(n.alcohol)} g`]] : []),
  ];
  return (
    <>
      <table className="w-full">
        <caption className="sr-only">Quota dei riferimenti giornalieri coperta da questo pasto</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Nutriente</th>
            <th scope="col">Quantità</th>
            <th scope="col">Quota giornaliera</th>
          </tr>
        </thead>
        <tbody className="grid gap-x-12 md:grid-cols-2">
          {RIFERIMENTI.map((r) => {
            const v = n[r.key];
            const quota = v / r.rif;
            return (
              <tr key={r.key} className="grid grid-cols-[1fr_auto] gap-y-2 border-b border-white/[0.07] py-3.5">
                <th scope="row" className="text-left font-semibold">
                  {r.nome}
                </th>
                <td className="tabular-nums">
                  {num(v, v < 10 ? 1 : 0)} {r.unit}
                </td>
                <td className="col-span-2">
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, quota * 100)}%`,
                        background: colore(valenza(quota, r.tipo)),
                        transition: "width .7s var(--ease-liquido), background-color .7s",
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-sm text-testo-3">
                    {num(quota * 100)}% {r.tipo === "max" ? "del massimo" : "di quanto serve"} in un giorno ({num(r.rif, 2)}{" "}
                    {r.unit}, {r.fonte})
                  </p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        {altri.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-testo-3">{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
