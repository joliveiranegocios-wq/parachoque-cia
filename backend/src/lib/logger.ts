/* eslint-disable no-console */

// Logger simples — pode ser trocado por winston/pino depois sem afetar os
// call-sites, já que a interface fica isolada aqui.
export const logger = {
  info: (message: string, meta?: unknown) => console.log(`[INFO] ${message}`, meta ?? ""),
  warn: (message: string, meta?: unknown) => console.warn(`[WARN] ${message}`, meta ?? ""),
  error: (message: string, meta?: unknown) => console.error(`[ERROR] ${message}`, meta ?? ""),
};
