import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Clock, HandHeart, Mail, MapPin, MessageCircle, Search, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES, centersQuery, whatsappLink } from "@/lib/centers";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ponte Solidária — doe para centros comunitários" },
      { name: "description", content: "Encontre centros comunitários perto de você, veja o que eles precisam e doe." },
      { property: "og:title", content: "Ponte Solidária" },
      { property: "og:description", content: "Conectamos doadores a centros comunitários que distribuem para quem precisa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(centersQuery),
  component: Index,
  errorComponent: () => <p className="p-10 text-center">Não foi possível carregar os centros.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Não encontrado.</p>,
});

function Index() {
  const { data: centers } = useSuspenseQuery(centersQuery);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const term = q.trim().toLowerCase();
  const list = centers.filter(
    (c) =>
      (!cat || c.categories.includes(cat)) &&
      (!term || [c.name, c.city, c.neighborhood, c.needs].join(" ").toLowerCase().includes(term)),
  );

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
          <HandHeart className="h-7 w-7 text-primary" /> Ponte Solidária
        </Link>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/cadastrar">Cadastrar centro</Link>
        </Button>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-10 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <p className="mb-4 inline-block rounded-full bg-accent px-4 py-1 text-sm font-medium text-accent-foreground">
            Doação que chega a quem precisa
          </p>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] md:text-7xl">
            Sua doação, <span className="text-primary">direto</span> para o bairro.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Encontre centros comunitários, veja o que cada um precisa agora e combine a entrega. Eles cuidam de distribuir para as famílias.
          </p>
          <Button asChild size="lg" className="mt-8 rounded-full px-8">
            <a href="#centros">Quero doar</a>
          </Button>
        </div>
        <ol className="space-y-4">
          {[
            { icon: Search, t: "Encontre um centro", d: "Busque pela sua cidade ou pelo que você tem para doar." },
            { icon: MessageCircle, t: "Combine a entrega", d: "Fale com o centro por WhatsApp ou e-mail." },
            { icon: Truck, t: "Eles distribuem", d: "O centro leva a doação a quem precisa." },
          ].map((s, i) => (
            <li key={s.t} className="flex gap-4 rounded-2xl bg-card p-5 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-secondary-foreground">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{s.t}</p>
                <p className="text-sm text-muted-foreground">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="centros" className="bg-muted/60 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-4xl font-extrabold">Centros comunitários</h2>
              <p className="mt-2 flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" /> {centers.length} centros cadastrados
              </p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cidade, bairro ou item" className="rounded-full bg-card pl-9" aria-label="Buscar centros" />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {[null, ...CATEGORIES].map((c) => (
              <button
                key={c ?? "all"}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
              >
                {c ?? "Todos"}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="mt-12 text-center text-muted-foreground">Nenhum centro encontrado com esses filtros.</p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <article key={c.id} className="flex flex-col rounded-3xl bg-card p-6 shadow-sm">
                  <h3 className="font-display text-2xl font-semibold leading-tight">{c.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0" />
                    {[c.neighborhood, c.city].filter(Boolean).join(", ")}
                  </p>
                  {c.description && <p className="mt-3 text-sm">{c.description}</p>}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.categories.map((k) => (
                      <Badge key={k} variant="secondary" className="rounded-full">{k}</Badge>
                    ))}
                  </div>
                  {c.needs && (
                    <div className="mt-4 rounded-2xl bg-accent/50 p-4 text-sm">
                      <p className="font-semibold">Precisamos agora</p>
                      <p className="mt-1">{c.needs}</p>
                    </div>
                  )}
                  <div className="mt-4 space-y-1 text-sm text-muted-foreground">
                    {c.address && <p>{c.address}</p>}
                    {c.hours && <p className="flex items-center gap-1"><Clock className="h-4 w-4" /> {c.hours}</p>}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    {c.whatsapp && (
                      <Button asChild className="flex-1 rounded-full">
                        <a href={whatsappLink(c.whatsapp, c.name)} target="_blank" rel="noreferrer">
                          <MessageCircle /> WhatsApp
                        </a>
                      </Button>
                    )}
                    {c.email && (
                      <Button asChild variant="outline" className="flex-1 rounded-full">
                        <a href={`mailto:${c.email}?subject=${encodeURIComponent("Quero doar")}`}>
                          <Mail /> E-mail
                        </a>
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="py-10 text-center text-sm text-muted-foreground">
        É um centro comunitário? <Link to="/cadastrar" className="font-medium text-primary underline">Cadastre-se gratuitamente</Link>
      </footer>
    </div>
  );
}
