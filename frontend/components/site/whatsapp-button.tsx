"use client";

import { MessageCircle } from "lucide-react";
import { useConfiguracao } from "@/lib/use-configuracao";

export function WhatsappButton() {
  const { data } = useConfiguracao();
  const numero = data?.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMERO || "";
  if (!numero) return null;

  const link = `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Olá! Vim pelo site da Parachoque & Cia e gostaria de mais informações."
  )}`;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
