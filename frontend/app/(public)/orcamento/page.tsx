import { BudgetForm } from "./budget-form";

export const metadata = { title: "Solicitar orçamento — Parachoque & Cia" };

export default function OrcamentoPage() {
  return (
    <section className="container-site py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-3xl font-bold text-navy-900">Solicitar orçamento</h1>
        <p className="mb-8 text-navy-600">
          Preencha os dados abaixo e anexe fotos do dano. Você receberá um protocolo para acompanhar o andamento.
        </p>
        <BudgetForm />
      </div>
    </section>
  );
}
