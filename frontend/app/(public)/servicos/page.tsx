import { ServiceCard } from "@/components/site/service-card";
import { fetchPublico } from "@/lib/server-api";
import { TipoServico } from "@/lib/types";

export const metadata = { title: "Serviços — Parachoque & Cia" };

export default async function ServicosPage() {
  const servicos = (await fetchPublico<TipoServico[]>("/servicos")) ?? [];

  return (
    <section className="container-site py-16">
      <h1 className="mb-2 text-3xl font-bold text-navy-900">Nossos serviços</h1>
      <p className="mb-8 max-w-2xl text-navy-600">
        Soluções completas para o seu veículo, da funilaria à estética final.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {servicos.map((servico) => (
          <ServiceCard key={servico.id} servico={servico} />
        ))}
      </div>
    </section>
  );
}
