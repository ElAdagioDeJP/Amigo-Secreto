import Link from "next/link";
import { ArrowRight, Gift, KeyRound, Shuffle, Sparkles } from "lucide-react";
import { RoomPreview } from "@/components/landing/room-preview";
import { LinkButton } from "@/components/link-button";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: Gift,
    title: "Crea la sala",
    body: "Ponle nombre, define el monto mínimo y decide si el sobre se abre al instante o a la hora que elijas.",
  },
  {
    icon: KeyRound,
    title: "Llena la lista",
    body: "Agrega a quienes ya sabes. Los que falten entran solos con el link mientras la lista siga abierta.",
  },
  {
    icon: Shuffle,
    title: "Sortea y reparte",
    body: "La baraja se revuelve una vez. Cada persona recibe un link personal con su papel. No hay vuelta atrás.",
  },
];

export default function Home() {
  return (
    <main className="grain flex-1">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Gift className="size-4" />
          </span>
          <span className="font-heading text-lg font-semibold">
            Amigo Secreto
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <LinkButton
            href="#como-funciona"
            variant="ghost"
            className="hidden sm:inline-flex"
          >
            Cómo funciona
          </LinkButton>
          <LinkButton href="/crear">Crear sala</LinkButton>
        </nav>
      </header>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28">
        <div>
          <Badge
            variant="outline"
            className="mb-6 gap-1.5 border-gold/50 bg-gold/10 text-gold-foreground"
          >
            <Sparkles className="size-3.5" />
            Sorteo cifrado de punta a punta
          </Badge>

          <h1 className="text-balance font-heading text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            El amigo secreto que ni tú puedes espiar.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Crea una sala, invita con un link y reparte los papeles en segundos.
            El sorteo no deja una lista escondida en ningún lado. Ni quien
            organiza puede ver quién le toca a quién.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/crear" size="lg" className="group">
              Crear una sala
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </LinkButton>
            <LinkButton href="/unirse" size="lg" variant="outline">
              Ya me invitaron
            </LinkButton>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            Sin cuentas. Sin correos. Toma dos minutos desde el celular.
          </p>
        </div>

        <div className="flex justify-center lg:justify-end">
          <RoomPreview />
        </div>
      </section>

      <section
        id="como-funciona"
        className="border-y bg-card/60 py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Cómo funciona
            </p>
            <h2 className="mt-3 text-balance font-heading text-4xl leading-tight">
              Tres pasos y el grupo ya tiene regalo.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="relative rounded-2xl border bg-background p-6"
              >
                <span className="font-heading text-5xl text-border">
                  0{index + 1}
                </span>
                <step.icon className="mt-4 size-5 text-primary" />
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              El secreto
            </p>
            <h2 className="mt-3 text-balance font-heading text-4xl leading-tight">
              Top secret no es una promesa. Es cómo está guardado.
            </h2>
            <p className="mt-5 text-muted-foreground">
              El sorteo no produce una tabla que alguien pueda consultar. Cada
              papel se cifra por separado con una llave que no vive en la base de
              datos. Sin el link de la persona, no hay nada que leer.
            </p>

            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Nadie se regala a sí mismo.",
                "Puedes excluir parejas o roommates.",
                "El sorteo se sella cuando la primera persona abre su sobre.",
                "El organizador tampoco tiene una pantalla con las respuestas.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border bg-card p-6 font-mono text-xs leading-relaxed text-muted-foreground shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-foreground">
              <span className="size-2 rounded-full bg-destructive/70" />
              <span className="size-2 rounded-full bg-gold" />
              <span className="size-2 rounded-full bg-primary/60" />
              <span className="ml-2 text-[11px] uppercase tracking-[0.18em]">
                assignments
              </span>
            </div>
            <p>giver: ana-ruiz</p>
            <p className="break-all text-foreground">
              v1.9sQ2m5K8xTn0pR4wY7bL3cH6dF1gJ2kM5nP8qS4tV7w=
            </p>
            <p className="mt-3">giver: beto-salas</p>
            <p className="break-all text-foreground">
              v1.4dF7hJ1kN6qR9tW2yA5cE8gL0mP3sV6zB1xK4nD7rT9u=
            </p>
            <p className="mt-4 border-t pt-4">
              No hay columna receiver_id. No hay query que devuelva el mapa.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row">
          <p>Hecho para la oficina, la familia y el grupo que deja todo para el 24.</p>
          <Link href="/crear" className="font-medium text-foreground hover:underline">
            Crear una sala
          </Link>
        </div>
      </footer>
    </main>
  );
}
