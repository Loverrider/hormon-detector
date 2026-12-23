import { colore, num } from "@/lib/colore";
import { RIFERIMENTI } from "@/lib/content";
import type { Nutrients } from "@/lib/nutrients";

/** Un terzo del totale giornaliero è la quota normale di un pasto. */
function valenza(quota: number, tipo: "max" | "min") {
  if (tipo === "min") return quota >= 0.3 ? 70 : quota >= 0.15 ? 0 : -40;
  return quota <= 0.33 ? 70 : quota <= 0.5 ? 0 : quota <= 0.8 ? -40 : -70;
}

export function Nutrienti({ n }: { n: Nutrients }) {
  const altri = [
    `${num(n.kcal)} kcal`,
    `${num(n.carbs)} g di carboidrati`,
    `${num(n.fat)} g di grassi`,
    ...(n.caffeine >= 1 ? [`${num(n.caffeine)} mg di caffeina`] : []),
    ...(n.alcohol >= 0.5 ? [`${num(n.alcohol)} g di alcol`] : []),
  ];
  return (
    <div className="pb-5">
      <p className="text-testo-2">{altri.join(", ")}</p>
      <table className="mt-3 w-full">
        <caption className="sr-only">Quota dei riferimenti giornalieri coperta da questo pasto</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Nutriente</th>
            <th scope="col">Quantità</th>
            <th scope="col">Quota giornaliera</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-filo">
          {RIFERIMENTI.map((r) => {
            const v = n[r.key];
            const quota = v / r.rif;
            return (
              <tr key={r.key}>
                <th scope="row" className="py-2.5 text-left font-semibold">
                  <span className="mr-3 inline-block size-3 rounded-full" style={{ background: colore(valenza(quota, r.tipo)) }} aria-hidden />
                  {r.nome}
                </th>
                <td className="py-2.5 text-right tabular-nums">
                  {num(v, v < 10 ? 1 : 0)} {r.unit}
                </td>
                <td className="w-[46%] py-2.5 text-right text-testo-2 tabular-nums">
                  {num(quota * 100)}% del {r.tipo === "max" ? "limite" : "fabbisogno"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
