import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Award, Users, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/site/service-card";
import { TestimonialCard } from "@/components/site/testimonial-card";
import { fetchPublico } from "@/lib/server-api";
import { Depoimento, TipoServico } from "@/lib/types";

const DIFERENCIAIS = [
  { icone: Award, titulo: "Mais de 25 anos de experiência", texto: "Referência em funilaria e pintura em Campinas/SP desde 1998." },
  { icone: ShieldCheck, titulo: "Qualidade garantida", texto: "Serviços com garantia e acabamento de fábrica." },
  { icone: Users, titulo: "Equipe especializada", texto: "Profissionais treinados e atualizados com as melhores técnicas." },
  { icone: Clock, titulo: "Agilidade", texto: "Prazos claros e acompanhamento do seu orçamento em tempo real." },
];

export default async function HomePage() {
  const [servicos, depoimentos] = await Promise.all([
    fetchPublico<TipoServico[]>("/servicos"),
    fetchPublico<Depoimento[]>("/depoimentos"),
  ]);

  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 py-20 text-white">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-3 inline-block rounded-full bg-accent-500/20 px-3 py-1 text-sm font-medium text-accent-300">
              Desde 1998 em Campinas/SP
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Funilaria, pintura e recuperação de para-choques com quem entende do assunto
            </h1>
            <p className="mt-4 text-lg text-navy-200">
              Especialistas em recuperação de para-choques, funilaria, pintura e estética
              automotiva — mais de 25 anos cuidando do seu veículo com qualidade, transparência e
              agilidade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/orcamento">
                <Button size="lg">Solicitar orçamento</Button>
              </Link>
              <Link href="/galeria">
                <Button size="lg" variant="outline" className="border-navy-400 text-white hover:bg-navy-800">
                  Ver trabalhos realizados
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10 lg:block">
            <Image
              src="/foto-oficina-polimento-carro.webp"
              alt="Polimento automotivo sendo realizado na oficina Parachoque & Cia"
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section className="container-site py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DIFERENCIAIS.map((item) => (
            <div key={item.titulo} className="text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-navy-50 text-navy-700">
                <item.icone className="h-7 w-7" />
              </div>
              <h3 className="font-semibold text-navy-900">{item.titulo}</h3>
              <p className="mt-1 text-sm text-navy-600">{item.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-site pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg">
            <Image
              src="/foto-oficina-polimento-detalhe.webp"
              alt="Detalhe do polimento automotivo feito à mão pela equipe da Parachoque & Cia"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div>
            <p className="mb-3 inline-block rounded-full bg-navy-50 px-3 py-1 text-sm font-medium text-navy-700">
              Atenção em cada detalhe
            </p>
            <h2 className="text-3xl font-bold text-navy-900">Cuidado artesanal, do início ao fim</h2>
            <p className="mt-4 text-navy-600">
              Cada etapa do serviço é conduzida por profissionais experientes, com técnica e
              paciência para entregar um acabamento de fábrica — do reparo estrutural ao
              polimento final.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Produtos e equipamentos profissionais",
                "Processo acompanhado do início ao fim",
                "Fotos de antes e depois para você conferir o resultado",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-navy-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {servicos && servicos.length > 0 && (
        <section className="bg-navy-50 py-16">
          <div className="container-site">
            <h2 className="mb-8 text-center text-3xl font-bold text-navy-900">Nossos serviços</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {servicos.map((servico) => (
                <ServiceCard key={servico.id} servico={servico} />
              ))}
            </div>
          </div>
        </section>
      )}

      {depoimentos && depoimentos.length > 0 && (
        <section className="container-site py-16">
          <h2 className="mb-8 text-center text-3xl font-bold text-navy-900">O que nossos clientes dizem</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {depoimentos.slice(0, 6).map((depoimento) => (
              <TestimonialCard key={depoimento.id} depoimento={depoimento} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-accent-500 py-14 text-center text-white">
        <div className="container-site">
          <h2 className="text-3xl font-bold">Precisa de um orçamento?</h2>
          <p className="mt-2 text-accent-50">Envie fotos do dano e receba um retorno rápido da nossa equipe.</p>
          <Link href="/orcamento">
            <Button size="lg" variant="secondary" className="mt-6">
              Solicitar agora
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
