import fs from "fs/promises";
import path from "path";
import { env } from "../config/env";

// Adapter de armazenamento de arquivos. Hoje só existe o driver "local"
// (grava em backend/uploads/...). Para escalar, basta implementar um driver
// "s3" que satisfaça a mesma interface — nenhum outro código precisa mudar.
export interface StorageDriver {
  save(relativePath: string, buffer: Buffer): Promise<string>;
  read(relativePath: string): Promise<Buffer>;
  remove(relativePath: string): Promise<void>;
  publicUrl(relativePath: string): string;
}

class LocalStorageDriver implements StorageDriver {
  private readonly root = path.resolve(process.cwd(), env.UPLOAD_DIR);

  async save(relativePath: string, buffer: Buffer): Promise<string> {
    const fullPath = path.join(this.root, relativePath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return relativePath;
  }

  async read(relativePath: string): Promise<Buffer> {
    const fullPath = path.join(this.root, relativePath);
    return fs.readFile(fullPath);
  }

  async remove(relativePath: string): Promise<void> {
    const fullPath = path.join(this.root, relativePath);
    await fs.rm(fullPath, { force: true });
  }

  publicUrl(relativePath: string): string {
    const normalized = relativePath.split(path.sep).join("/");
    return `${env.BASE_URL}/uploads/${normalized}`;
  }
}

function createStorageDriver(): StorageDriver {
  switch (env.STORAGE_DRIVER) {
    case "local":
      return new LocalStorageDriver();
    case "s3":
      throw new Error(
        "STORAGE_DRIVER=s3 ainda não foi implementado. Implemente S3StorageDriver em src/lib/storage.ts."
      );
    default:
      return new LocalStorageDriver();
  }
}

export const storage = createStorageDriver();
