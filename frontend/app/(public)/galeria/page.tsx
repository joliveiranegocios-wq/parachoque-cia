import { GalleryClient } from "./gallery-client";

export const metadata = { title: "Galeria — Parachoque & Cia" };

export default function GaleriaPage() {
  return (
    <section className="container-site py-16">
      <h1 className="mb-2 text-3xl font-bold text-navy-900">Galeria de trabalhos</h1>
      <p className="mb-8 max-w-2xl text-navy-600">Veja alguns dos resultados antes e depois dos nossos serviços.</p>
      <GalleryClient />
    </section>
  );
}
