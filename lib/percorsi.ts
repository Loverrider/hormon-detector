/** Dove tornare dopo l'accesso: solo pagine interne sotto /app, mai un indirizzo esterno. */
export const dopoAccesso = (da: unknown): string =>
  typeof da === "string" && da.length <= 200 && /^\/app(?:\/[\w-]+)*(?:\?[\w=&-]*)?$/.test(da) ? da : "/app";
