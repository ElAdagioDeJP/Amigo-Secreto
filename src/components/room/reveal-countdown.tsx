"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDateTime } from "@/lib/format";

type Parts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function partsUntil(target: number, now: number): Parts {
  const total = Math.max(0, target - now);

  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total / 3_600_000) % 24),
    minutes: Math.floor((total / 60_000) % 60),
    seconds: Math.floor((total / 1000) % 60),
  };
}

const LABELS: { key: keyof Parts; label: string }[] = [
  { key: "days", label: "días" },
  { key: "hours", label: "horas" },
  { key: "minutes", label: "min" },
  { key: "seconds", label: "seg" },
];

export function RevealCountdown({ revealAt }: { revealAt: Date }) {
  const target = revealAt.getTime();
  const [now, setNow] = useState<number | null>(null);
  const router = useRouter();
  const refreshed = useRef(false);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const id = setInterval(update, 1000);

    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const done = now !== null && target <= now;

  useEffect(() => {
    if (done && !refreshed.current) {
      refreshed.current = true;
      router.refresh();
    }
  }, [done, router]);

  const parts = now === null ? null : partsUntil(target, now);

  return (
    <div className="mt-3">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
        {done ? "Es la hora" : "Tu amigo secreto se revela en"}
      </p>
      <div className="mt-2 flex flex-wrap gap-2" aria-hidden="true">
        {LABELS.map(({ key, label }) => (
          <div
            key={key}
            className="min-w-16 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-center"
          >
            <p className="font-heading text-2xl leading-none tabular-nums">
              {parts ? parts[key] : "--"}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {label}
            </p>
          </div>
        ))}
      </div>
      <p className="sr-only">
        El reveal está programado para {formatDateTime(revealAt)}.
      </p>
    </div>
  );
}
