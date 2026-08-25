import Link from "next/link";
import { Wrench, PaintBucket, Sparkles, Shield, SprayCan, Car } from "lucide-react";
import { TipoServico } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";

const ICONES: Record<string, React.ComponentType<{ className?: string }>> = {
  funilaria: Wrench,
  "pintura-automotiva": PaintBucket,
  polimento: Sparkles,
  vitrificacao: Shield,
  "higienizacao-interna": SprayCan,
};

export function ServiceCard({ servico }: { servico: TipoServico }) {
  const Icone = ICONES[servico.slug] ?? Car;
  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-50 text-accent-500">
          <Icone className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-navy-900">{servico.nome}</h3>
        <p className="flex-1 text-sm text-navy-600">{servico.descricao}</p>
        <Link href="/orcamento" className="text-sm font-medium text-accent-600 hover:underline">
          Solicitar orçamento →
        </Link>
      </CardContent>
    </Card>
  );
}
