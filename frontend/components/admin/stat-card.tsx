import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  titulo: string;
  valor: string | number;
  icone: LucideIcon;
  cor?: string;
}

export function StatCard({ titulo, valor, icone: Icone, cor = "bg-accent-50 text-accent-600" }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", cor)}>
          <Icone className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-navy-500">{titulo}</p>
          <p className="text-2xl font-bold text-navy-900">{valor}</p>
        </div>
      </CardContent>
    </Card>
  );
}
