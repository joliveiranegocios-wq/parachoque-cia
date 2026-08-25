import { MapPin, Clock, Phone, Mail } from "lucide-react";
import { ContactForm } from "./contact-form";
import { Card, CardContent } from "@/components/ui/card";
import { fetchPublico } from "@/lib/server-api";
import { ConfiguracaoEmpresa } from "@/lib/types";

export const metadata = { title: "Contato — Parachoque & Cia" };

export default async function ContatoPage() {
  const config = await fetchPublico<ConfiguracaoEmpresa>("/configuracao");

  return (
    <section className="container-site py-16">
      <h1 className="mb-2 text-3xl font-bold text-navy-900">Fale conosco</h1>
      <p className="mb-8 max-w-2xl text-navy-600">
        Tire suas dúvidas ou solicite mais informações — respondemos o mais rápido possível.
      </p>

      <div className="grid gap-10 lg:grid-cols-2">
        <Card>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3">
              {config?.endereco && (
                <p className="flex items-start gap-3 text-sm text-navy-700">
                  <MapPin className="mt-0.5 h-5 w-5 text-accent-500" /> {config.endereco}
                </p>
              )}
              {config?.horarioFuncionamento && (
                <p className="flex items-start gap-3 text-sm text-navy-700">
                  <Clock className="mt-0.5 h-5 w-5 text-accent-500" /> {config.horarioFuncionamento}
                </p>
              )}
              {config?.telefone && (
                <p className="flex items-start gap-3 text-sm text-navy-700">
                  <Phone className="mt-0.5 h-5 w-5 text-accent-500" /> {config.telefone}
                </p>
              )}
              {config?.email && (
                <p className="flex items-start gap-3 text-sm text-navy-700">
                  <Mail className="mt-0.5 h-5 w-5 text-accent-500" /> {config.email}
                </p>
              )}
            </CardContent>
          </Card>

          {config?.endereco && (
            <div className="aspect-video overflow-hidden rounded-xl border border-navy-100">
              <iframe
                title="Localização"
                className="h-full w-full"
                loading="lazy"
                src={`https://www.google.com/maps?q=${encodeURIComponent(config.endereco)}&output=embed`}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
