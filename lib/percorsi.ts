/** Dove si arriva dopo l'accesso: la prima sezione, che orienta prima di chiedere qualcosa. */
export const CASA = "/cibi";

const INTERNO = /^\/(?:cibi|pasto|diario|analisi|profilo)(?:\/[\w-]+)*(?:\?[\w=&-]*)?$/;

/** Dove tornare dopo l'accesso: solo pagine interne dell'app, mai un indirizzo esterno. */
export const dopoAccesso = (da: unknown): string =>
  typeof da === "string" && da.length <= 200 && INTERNO.test(da) && !/[\r\n]/.test(da) ? da : CASA;
