"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, MapPin, Clock, Phone, Lock } from "lucide-react";
import { useConfiguracao } from "@/lib/use-configuracao";

export function SiteFooter() {
  const { data } = useConfiguracao();

  return (
    <footer className="border-t border-navy-100 bg-navy-900 text-navy-100">
      <div className="container-site grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Image src="/logo.webp" alt={data?.nome ?? "Parachoque & Cia"} width={32} height={32} className="rounded-md" />
            <h3 className="text-lg font-semibold text-white">{data?.nome ?? "Parachoque & Cia"}</h3>
          </div>
          <p className="text-sm text-navy-300">
            Funilaria, pintura, recuperação de para-choques e estética automotiva com mais de 25
            anos de experiência em Campinas/SP.
          </p>
          <div className="mt-4 flex gap-3">
            {data?.facebookUrl && (
              <a href={data.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <Facebook className="h-5 w-5 text-navy-300 hover:text-accent-400" />
              </a>
            )}
            {data?.instagramUrl && (
              <a href={data.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <Instagram className="h-5 w-5 text-navy-300 hover:text-accent-400" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-3 font-semibold text-white">Contato</h4>
          <ul className="space-y-2 text-sm text-navy-300">
            {data?.telefone && (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> {data.telefone}
              </li>
            )}
            {data?.endereco && (
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {data.endereco}
              </li>
            )}
            {data?.horarioFuncionamento && (
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4" /> {data.horarioFuncionamento}
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-semibold text-white">Links úteis</h4>
          <ul className="space-y-2 text-sm text-navy-300">
            <li><Link href="/servicos" className="hover:text-accent-400">Serviços</Link></li>
            <li><Link href="/galeria" className="hover:text-accent-400">Galeria de trabalhos</Link></li>
            <li><Link href="/orcamento" className="hover:text-accent-400">Solicitar orçamento</Link></li>
            <li><Link href="/acompanhar" className="hover:text-accent-400">Acompanhar orçamento</Link></li>
          </ul>
        </div>
      </div>

      <div className="container-site flex flex-col items-center justify-between gap-2 border-t border-navy-800 py-4 text-xs text-navy-400 sm:flex-row">
        <p>
          © {new Date().getFullYear()} {data?.nome ?? "Parachoque & Cia"}. Todos os direitos reservados.
        </p>
        <Link href="/admin/login" className="flex items-center gap-1.5 hover:text-accent-400">
          <Lock className="h-3.5 w-3.5" /> Área restrita
        </Link>
      </div>
    </footer>
  );
}
