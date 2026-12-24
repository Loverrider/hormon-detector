import { colore, num } from "@/lib/colore";
import { RIFERIMENTI } from "@/lib/content";
import type { Nutrients } from "@/lib/nutrients";
import { type Riga, stimaBase } from "@/lib/piatto";
import { IconaFreccia } from "./icone";

/** Un terzo del totale giornaliero è la quota normale di un pasto. */
function valenza(quota: number, tipo: "max" | "min") {
  if (tipo === "min") return quota >= 0.3 ? 70 : quota >= 0.15 ? 0 : -40;
  return quota <= 0.33 ? 70 : quota <= 0.5 ? 0 : quota <= 0.8 ? -40 : -70;
}

/** I numeri dietro al voto, chiusi finché non si chiedono. */
export function Nutrienti({ n, righe, grammi }: { n: Nutrients; righe?: undefined; grammi?: undefined } | { n?: undefined; righe: Riga[]; grammi: number }) {
  const v = n ?? stimaBase([{ per100: righe[0].per100, grammi }]);
  const altri = [
    ["Energia", `${num(v.kcal)} kcal`],
    ["Carboidrati", `${num(v.carbs)} g`],
    ["Grassi", `${num(v.fat)} g`],
    ...(v.caffeine >= 1 ? [["Caffeina", `${num(v.caffeine)} mg`]] : []),
    ...(v.alcohol >= 0.5 ? [["Alcol", `${num(v.alcohol)} g`]] : []),
  ];
  return (
    <details className="gruppo">
      <summary className="riga">
        <span className="flex-1 font-semibold">Valori nutrizionali</span>
        <span className="text-testo-2">{num(v.kcal)} kcal</span>
        <IconaFreccia className="freccia -mr-1 size-4" />
      </summary>
      <table className="w-full border-t border-filo text-[0.9375rem]">
        <caption className="sr-only">Quantità e quota dei riferimenti giornalieri</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Nutriente</th>
            <th scope="col">Quantità</th>
            <th scope="col">Quota giornaliera</th>
          </tr>
        </thead>
        <tbody className="[&>tr+tr]:border-t [&>tr+tr]:border-filo">
          {altri.map(([nome, q]) => (
            <tr key={nome}>
              <th scope="row" className="py-2.5 pl-4 text-left font-semibold">
                {nome}
              </th>
              <td className="py-2.5 text-right">{q}</td>
              <td className="w-[42%] pr-4" />
            </tr>
          ))}
          {RIFERIMENTI.map((r) => {
            const x = v[r.key];
            const quota = x / r.rif;
            return (
              <tr key={r.key}>
                <th scope="row" className="py-2.5 pl-4 text-left font-semibold">
                  {r.nome}
                </th>
                <td className="py-2.5 text-right whitespace-nowrap">
                  {num(x, x < 10 ? 1 : 0)} {r.unit}
                </td>
                <td className="w-[42%] py-2.5 pr-4 text-right text-testo-2">
                  <span className="mr-2 inline-block size-2 rounded-full align-middle" style={{ background: colore(valenza(quota, r.tipo)) }} aria-hidden />
                  {num(quota * 100)}% del {r.tipo === "max" ? "limite" : "bisogno"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </details>
  );
}
