"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function AcompanharBuscaPage() {
  const [protocolo, setProtocolo] = useState("");
  const router = useRouter();

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (protocolo.trim()) router.push(`/acompanhar/${encodeURIComponent(protocolo.trim())}`);
  }

  return (
    <section className="container-site py-16">
      <div className="mx-auto max-w-md">
        <h1 className="mb-2 text-3xl font-bold text-navy-900">Acompanhar orçamento</h1>
        <p className="mb-8 text-navy-600">Informe o número de protocolo recebido ao solicitar o orçamento.</p>
        <Card>
          <CardContent>
            <form onSubmit={buscar} className="space-y-4">
              <div>
                <Label htmlFor="protocolo">Número de protocolo</Label>
                <Input
                  id="protocolo"
                  placeholder="Ex: PC-260822-AB12"
                  value={protocolo}
                  onChange={(e) => setProtocolo(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                <Search className="h-4 w-4" /> Buscar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
