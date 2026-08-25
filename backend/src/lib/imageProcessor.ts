import sharp from "sharp";
import path from "path";
import { storage } from "./storage";

interface ImagemProcessada {
  url: string;
  urlThumb: string;
  path: string;
  pathThumb: string;
}

// Redimensiona/comprime a imagem enviada (máx. 1920px de largura, JPEG 80%)
// e gera uma miniatura (400px), evitando sobrecarregar o servidor com fotos
// de câmeras/celulares em alta resolução.
export async function processarEArmazenarImagem(
  buffer: Buffer,
  pastaRelativa: string,
  nomeBase: string
): Promise<ImagemProcessada> {
  const principal = await sharp(buffer)
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  const thumb = await sharp(buffer)
    .rotate()
    .resize({ width: 400, withoutEnlargement: true })
    .jpeg({ quality: 75 })
    .toBuffer();

  const arquivoPrincipal = path.posix.join(pastaRelativa, `${nomeBase}.jpg`);
  const arquivoThumb = path.posix.join(pastaRelativa, `thumb_${nomeBase}.jpg`);

  await storage.save(arquivoPrincipal, principal);
  await storage.save(arquivoThumb, thumb);

  return {
    url: storage.publicUrl(arquivoPrincipal),
    urlThumb: storage.publicUrl(arquivoThumb),
    path: arquivoPrincipal,
    pathThumb: arquivoThumb,
  };
}

// Gera uma imagem comparativa lado a lado (antes | depois) para uso em
// redes sociais ou na galeria do site.
export async function gerarComparativoAntesDepois(
  bufferAntes: Buffer,
  bufferDepois: Buffer
): Promise<Buffer> {
  const largura = 800;
  const altura = 600;

  const [antes, depois] = await Promise.all([
    sharp(bufferAntes).rotate().resize(largura, altura, { fit: "cover" }).toBuffer(),
    sharp(bufferDepois).rotate().resize(largura, altura, { fit: "cover" }).toBuffer(),
  ]);

  return sharp({
    create: {
      width: largura * 2 + 8,
      height: altura,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite([
      { input: antes, left: 0, top: 0 },
      { input: depois, left: largura + 8, top: 0 },
    ])
    .jpeg({ quality: 85 })
    .toBuffer();
}
