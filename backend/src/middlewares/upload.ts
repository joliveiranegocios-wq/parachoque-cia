import multer from "multer";
import { env } from "../config/env";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

// Recebe os arquivos em memória (buffer) para que Sharp processe antes de
// gravar em disco. Valida tipo MIME e tamanho máximo configurável.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
      cb(new Error("Tipo de arquivo não permitido. Envie apenas JPG, PNG ou WEBP."));
      return;
    }
    cb(null, true);
  },
});
