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

const pad = (value: number) => String(value).padStart(2, "0");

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
      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {done ? "Es la hora" : "Se revela en"}
      </p>
      <div className="mt-1.5 inline-flex flex-col rounded-xl border border-gold/25 bg-primary px-3 py-2 text-primary-foreground shadow-sm">
        <div
          className="flex items-baseline gap-0.5 font-mono text-2xl leading-none tabular-nums tracking-tight text-gold"
          aria-hidden="true"
        >
          <span>{parts ? pad(parts.days) : "--"}</span>
          <span className="text-gold/50">:</span>
          <span>{parts ? pad(parts.hours) : "--"}</span>
          <span className="text-gold/50">:</span>
          <span>{parts ? pad(parts.minutes) : "--"}</span>
          <span className="text-gold/50">:</span>
          <span>{parts ? pad(parts.seconds) : "--"}</span>
        </div>
        <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-primary-foreground/55">
          días · horas · min · seg
        </p>
      </div>
      <p className="sr-only">
        El reveal está programado para {formatDateTime(revealAt)}.
      </p>
    </div>
  );
}
