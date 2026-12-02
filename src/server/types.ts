export type FormState =
  | { ok: boolean; message?: string; token?: string }
  | null;

export type RoomStatus = "open" | "closed" | "drawn";
export type RevealMode = "instant" | "scheduled";

export type RoomHeader = {
  id: string;
  slug: string;
  name: string;
  status: RoomStatus;
  currency: string;
  minAmountCents: number;
  revealMode: RevealMode;
  revealAt: Date | null;
  drawnAt: Date | null;
};

export type PublicParticipant = {
  id: string;
  displayName: string;
  isOrganizer: boolean;
  claimed: boolean;
  viewed: boolean;
};

export type WishlistEntry = {
  id: string;
  label: string;
  url: string | null;
};

export type ParticipantView =
  | { kind: "waiting" }
  | { kind: "scheduled"; revealAt: Date }
  | {
      kind: "revealed";
      receiverName: string;
      wishlist: WishlistEntry[];
    };

export type ParticipantSession = {
  participant: {
    id: string;
    displayName: string;
    isOrganizer: boolean;
  };
  room: RoomHeader;
  view: ParticipantView;
  myWishlist: WishlistEntry[];
};

export type AdminDashboard = {
  room: RoomHeader;
  participants: PublicParticipant[];
  exclusions: {
    id: string;
    participantA: string;
    participantB: string;
  }[];
  stats: {
    total: number;
    claimed: number;
    viewed: number;
  };
};
