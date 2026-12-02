import Image from "next/image";
import Link from "next/link";
import { ArrowRight, EyeOff, Gift, HeartHandshake, KeyRound, Lock, Shuffle, Sparkles } from "lucide-react";
import { RoomPreview } from "@/components/landing/room-preview";
import { LinkButton } from "@/components/link-button";
import { Marquee } from "@/components/ui/marquee";

const steps = [
  {
    icon: Gift,
    title: "Crea la sala",
    body: "Ponle nombre y el monto. Tú también participas.",
  },
  {
    icon: KeyRound,
    title: "Comparte el link",
    body: "Cada quien entra con su nombre. La lista se llena sola.",
  },
  {
    icon: Shuffle,
    title: "Sortea y listo",
    body: "Cada quien recibe su papel en privado. Nadie más lo ve.",
  },
];

const names = [
  "Ana",
  "Beto",
  "Carla",
  "Diego",
  "Elena",
  "Fer",
  "Gaby",
  "Hugo",
  "Irene",
  "Julián",
];

export default function Home() {
  return (
    <main className="flex-1">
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

      <section className="relative isolate overflow-hidden border-b border-primary/10">
        <div
          aria-hidden
          className="absolute -left-24 top-32 size-72 rounded-full bg-gold/30 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -right-24 bottom-10 size-80 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-6 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pb-32">
          <div>
            <div className="-rotate-2 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-foreground shadow-sm">
              <Sparkles className="size-3.5" />
              Sorteo secreto, en serio
            </div>

            <h1 className="mt-6 text-balance font-heading text-5xl leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              El amigo secreto que{" "}
              <span className="text-primary">ni tú puedes espiar.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Una sala, un link y listo. Cada quien recibe su amigo en secreto y
              nadie puede ver la lista completa. Ni quien organiza.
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

          <div className="relative mx-auto w-full max-w-lg lg:mx-0">
            <div className="overflow-hidden rounded-[2rem] border border-primary/10 shadow-2xl">
              <Image
                src="/images/hero.jpg"
                alt="Regalos envueltos en verde y crema con listón dorado"
                width={1536}
                height={1024}
                preload
                sizes="(max-width: 1024px) 100vw, 520px"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="relative z-10 -mt-12 mx-auto w-[88%] lg:absolute lg:-bottom-16 lg:-left-10 lg:mt-0 lg:w-[72%] lg:-rotate-1">
              <RoomPreview />
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="relative border-t border-primary/15 bg-primary py-3"
        >
          <Marquee repeat={2} className="[--duration:38s] p-0">
            {names.map((name) => (
              <span
                key={name}
                className="flex items-center gap-4 px-5 text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/85"
              >
                {name}
                <span className="text-gold">✦</span>
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      <section
        id="como-funciona"
        className="border-b bg-card/60 py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Cómo funciona
            </p>
            <h2 className="mt-3 text-balance font-heading text-4xl leading-tight sm:text-5xl">
              Tres pasos y el grupo ya tiene regalo.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className={[
                  "relative rounded-2xl border bg-background p-6 transition-transform duration-300 hover:-translate-y-1",
                  index === 0 ? "md:-rotate-1" : "",
                  index === 1 ? "md:translate-y-3" : "",
                  index === 2 ? "md:rotate-1" : "",
                ].join(" ")}
              >
                <span className="font-heading text-5xl text-primary/20">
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

      <section className="relative overflow-hidden bg-primary py-20 text-primary-foreground lg:py-24">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 size-96 rounded-full bg-gold/25 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 size-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Sin atajos
          </p>
          <p className="mt-5 text-balance font-heading text-4xl leading-[1.08] sm:text-5xl">
            El organizador reparte links, no papeles.
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-primary-foreground/70">
            Ni quien organiza puede ver a quién le tocó cada quien. Eso se queda
            entre tú y tu sobre.
          </p>
          <LinkButton
            href="/crear"
            size="lg"
            className="mt-8 bg-gold text-gold-foreground hover:bg-gold/90"
          >
            Crear mi sala
            <ArrowRight className="size-4" />
          </LinkButton>
        </div>
      </section>

      <section className="border-t py-20 lg:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Así de simple
            </p>
            <h2 className="mt-3 text-balance font-heading text-4xl leading-tight sm:text-5xl">
              Tú solo abres tu sobre. Nadie más sabe qué dice.
            </h2>
            <p className="mt-5 text-muted-foreground">
              No hay listas escondidas ni forma de espiar. Si no eres tú, no
              puedes ver tu papel.
            </p>

            <ul className="mt-8 space-y-5">
              {[
                {
                  icon: EyeOff,
                  title: "Solo tú ves tu papel",
                  body: "Ni el organizador ni el resto del grupo.",
                },
                {
                  icon: Lock,
                  title: "El sorteo se sella",
                  body: "Se hace una vez y no hay botón para repetirlo.",
                },
                {
                  icon: HeartHandshake,
                  title: "Solo queda regalar",
                  body: "Cada quien recibe su amigo en privado.",
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <Image
              src="/images/exchange.jpg"
              alt="Dos manos intercambiando un regalo envuelto"
              width={1200}
              height={800}
              className="aspect-[4/3] w-full rounded-[2rem] border object-cover shadow-2xl"
            />
            <div className="absolute -bottom-5 -left-4 -rotate-3 rounded-2xl border bg-card px-4 py-3 shadow-lg sm:-left-6">
              <p className="font-heading text-lg leading-none">
                Solo para tus ojos
              </p>
            </div>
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
