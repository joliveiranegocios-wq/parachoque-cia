"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/servicos", label: "Serviços" },
  { href: "/galeria", label: "Galeria" },
  { href: "/contato", label: "Contato" },
  { href: "/acompanhar", label: "Acompanhar orçamento" },
];

export function SiteHeader() {
  const [aberto, setAberto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="container-site flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-navy-900">
          <Image src="/logo.webp" alt="Parachoque & Cia" width={36} height={36} className="rounded-md" priority />
          Parachoque & Cia
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-navy-700 hover:text-accent-600">
              {link.label}
            </Link>
          ))}
          <Link href="/orcamento">
            <Button size="sm">Solicitar orçamento</Button>
          </Link>
        </nav>

        <button className="md:hidden" onClick={() => setAberto((v) => !v)} aria-label="Abrir menu">
          {aberto ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {aberto && (
        <nav className="border-t border-navy-100 bg-white md:hidden">
          <div className="container-site flex flex-col gap-1 py-3">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setAberto(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/orcamento" onClick={() => setAberto(false)}>
              <Button size="sm" className="mt-1 w-full">
                Solicitar orçamento
              </Button>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
