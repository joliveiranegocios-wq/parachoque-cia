import { Star } from "lucide-react";
import { Depoimento } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";

export function TestimonialCard({ depoimento }: { depoimento: Depoimento }) {
  return (
    <Card>
      <CardContent>
        <div className="mb-2 flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < depoimento.nota ? "fill-accent-400 text-accent-400" : "text-navy-200"}`}
            />
          ))}
        </div>
        <p className="mb-4 text-sm italic text-navy-700">&ldquo;{depoimento.texto}&rdquo;</p>
        <p className="text-sm font-semibold text-navy-900">{depoimento.nomeCliente}</p>
      </CardContent>
    </Card>
  );
}
