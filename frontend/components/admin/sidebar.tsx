"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Camera,
  Share2,
  Settings,
  UserCog,
  LogOut,
  MessageSquare,
  Star,
  Wrench as ServiceIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const ITENS = [
  { href: "/admin/dashboard", label: "Dashboard", icone: LayoutDashboard, roles: ["ADMIN", "GERENTE", "FUNCIONARIO"] },
  { href: "/admin/orcamentos", label: "Orçamentos", icone: FileText, roles: ["ADMIN", "GERENTE", "FUNCIONARIO"] },
  { href: "/admin/clientes", label: "Clientes", icone: Users, roles: ["ADMIN", "GERENTE", "FUNCIONARIO"] },
  { href: "/admin/fotos", label: "Fotos antes/depois", icone: Camera, roles: ["ADMIN", "GERENTE", "FUNCIONARIO"] },
  { href: "/admin/redes-sociais", label: "Redes sociais", icone: Share2, roles: ["ADMIN", "GERENTE"] },
  { href: "/admin/mensagens", label: "Mensagens de contato", icone: MessageSquare, roles: ["ADMIN", "GERENTE", "FUNCIONARIO"] },
  { href: "/admin/depoimentos", label: "Depoimentos", icone: Star, roles: ["ADMIN", "GERENTE"] },
  { href: "/admin/servicos", label: "Catálogo de serviços", icone: ServiceIcon, roles: ["ADMIN", "GERENTE"] },
  { href: "/admin/usuarios", label: "Usuários", icone: UserCog, roles: ["ADMIN"] },
  { href: "/admin/configuracoes", label: "Configurações", icone: Settings, roles: ["ADMIN", "GERENTE"] },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { usuario, logout } = useAuth();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-navy-100 bg-navy-900 text-white">
      <div className="flex h-16 items-center gap-2 border-b border-navy-800 px-5 font-bold">
        <Image src="/logo.webp" alt="Parachoque & Cia" width={28} height={28} className="rounded-md" />
        Parachoque & Cia
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {ITENS.filter((item) => !usuario || item.roles.includes(usuario.role)).map((item) => {
          const ativo = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-navy-200 hover:bg-navy-800 hover:text-white",
                ativo && "bg-accent-500 text-white hover:bg-accent-500"
              )}
            >
              <item.icone className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 p-3">
        <p className="truncate px-3 text-xs text-navy-400">{usuario?.nome}</p>
        <button
          onClick={logout}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-navy-200 hover:bg-navy-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}
