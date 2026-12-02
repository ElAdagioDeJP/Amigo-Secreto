import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RoomStatus } from "@/server/types";

const labels: Record<RoomStatus, string> = {
  open: "Lista abierta",
  closed: "Lista cerrada",
  drawn: "Sorteo hecho",
};

export function RoomStatusBadge({
  status,
  className,
}: {
  status: RoomStatus;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5",
        status === "open" && "border-primary/30 bg-primary/10 text-primary",
        status === "closed" && "border-gold/50 bg-gold/10 text-gold-foreground",
        status === "drawn" && "bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "open" && "bg-primary",
          status === "closed" && "bg-gold",
          status === "drawn" && "bg-muted-foreground",
        )}
      />
      {labels[status]}
    </Badge>
  );
}
