import crypto from "crypto";

// Hash simples (não reversível) usado para armazenar refresh tokens no
// banco — permite revogar/consultar sem guardar o token em texto puro.
export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}
