/** Se Supabase non risponde entro 8 secondi la richiesta fallisce, invece di tenere ferma la pagina. */
export const conScadenza: typeof fetch = (dove, opzioni) =>
  fetch(dove, { ...opzioni, signal: opzioni?.signal ?? AbortSignal.timeout(8000) });
