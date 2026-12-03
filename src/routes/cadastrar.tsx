import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowLeft, HandHeart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/centers";

export const Route = createFileRoute("/cadastrar")({
  head: () => ({
    meta: [
      { title: "Cadastrar centro comunitário — Ponte Solidária" },
      { name: "description", content: "Cadastre seu centro comunitário e receba doações da sua região." },
      { property: "og:title", content: "Cadastre seu centro comunitário" },
      { property: "og:description", content: "Receba doações e distribua para quem precisa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cadastrar,
});

const FIELDS = [
  { name: "name", label: "Nome do centro *", required: true },
  { name: "city", label: "Cidade *", required: true },
  { name: "neighborhood", label: "Bairro" },
  { name: "address", label: "Endereço para entrega" },
  { name: "hours", label: "Horário de recebimento", placeholder: "Ex.: Seg a Sex, 9h às 17h" },
  { name: "whatsapp", label: "WhatsApp (com DDD)", placeholder: "11 99999-9999" },
  { name: "email", label: "E-mail", type: "email" },
] as const;

function Cadastrar() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [cats, setCats] = useState<string[]>([]);

  const save = useMutation({
    mutationFn: async (row: Record<string, string>) => {
      const { error } = await supabase.from("centers").insert({
        name: row["name"] ?? "",
        city: row["city"] ?? "",
        neighborhood: row["neighborhood"] ?? "",
        address: row["address"] ?? "",
        hours: row["hours"] ?? "",
        whatsapp: (row["whatsapp"] ?? "").replace(/\D/g, "").replace(/^(?!55)(\d{10,11})$/, "55$1"),
        email: row["email"] ?? "",
        description: row["description"] ?? "",
        needs: row["needs"] ?? "",
        categories: cats,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["centers"] });
      toast.success("Centro cadastrado! Ele já aparece para os doadores.");
      navigate({ to: "/" });
    },
    onError: () => toast.error("Não foi possível cadastrar. Confira os dados e tente novamente."),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const row: Record<string, string> = {};
    fd.forEach((v, k) => (row[k] = String(v).trim()));
    if (!row["whatsapp"] && !row["email"]) {
      toast.error("Informe um WhatsApp ou e-mail para os doadores falarem com vocês.");
      return;
    }
    save.mutate(row);
  }

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
        <div className="mt-6 flex items-center gap-3">
          <HandHeart className="h-9 w-9 text-primary" />
          <h1 className="font-display text-4xl font-extrabold">Cadastre seu centro</h1>
        </div>
        <p className="mt-3 text-muted-foreground">Conte o que vocês precisam e como os doadores podem entregar.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-3xl bg-card p-6 shadow-sm md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.name} className="space-y-2">
                <Label htmlFor={f.name}>{f.label}</Label>
                <Input id={f.name} name={f.name} required={"required" in f} type={"type" in f ? f.type : "text"} placeholder={"placeholder" in f ? f.placeholder : undefined} maxLength={120} />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Sobre o centro</Label>
            <Textarea id="description" name="description" maxLength={1000} placeholder="Quem vocês atendem?" />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">O que vocês recebem</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const on = cats.includes(c);
                return (
                  <button type="button" key={c} aria-pressed={on} onClick={() => setCats(on ? cats.filter((x) => x !== c) : [...cats, c])}
                    className={`rounded-full border px-4 py-1.5 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="needs">O que mais precisam agora</Label>
            <Textarea id="needs" name="needs" maxLength={1000} placeholder="Ex.: fraldas G, leite em pó, agasalhos" />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={save.isPending}>
            {save.isPending ? "Enviando..." : "Cadastrar centro"}
          </Button>
        </form>
      </div>
    </div>
  );
}
