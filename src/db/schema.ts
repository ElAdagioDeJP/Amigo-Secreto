import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const rooms = pgTable(
  "rooms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    adminTokenHash: text("admin_token_hash").notNull(),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    minAmountCents: integer("min_amount_cents").notNull().default(0),
    status: text("status", { enum: ["open", "closed", "drawn"] })
      .notNull()
      .default("open"),
    revealMode: text("reveal_mode", { enum: ["instant", "scheduled"] })
      .notNull()
      .default("instant"),
    revealAt: timestamptz("reveal_at"),
    drawnAt: timestamptz("drawn_at"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("rooms_slug_key").on(t.slug),
    index("rooms_admin_token_hash_idx").on(t.adminTokenHash),
    check("rooms_min_amount_non_negative", sql`${t.minAmountCents} >= 0`),
    check(
      "rooms_reveal_at_required",
      sql`${t.revealMode} <> 'scheduled' or ${t.revealAt} is not null`,
    ),
  ],
);

export const participants = pgTable(
  "participants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    tokenHash: text("token_hash").notNull(),
    isOrganizer: boolean("is_organizer").notNull().default(false),
    claimedAt: timestamptz("claimed_at"),
    viewedAt: timestamptz("viewed_at"),
    joinedAt: timestamptz("joined_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("participants_room_name_key").on(
      t.roomId,
      sql`lower(${t.displayName})`,
    ),
    uniqueIndex("participants_token_hash_key").on(t.tokenHash),
  ],
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    url: text("url"),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("wishlist_items_participant_idx").on(t.participantId)],
);

export const exclusions = pgTable(
  "exclusions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    participantA: uuid("participant_a")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    participantB: uuid("participant_b")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("exclusions_pair_key").on(
      t.roomId,
      sql`least(${t.participantA}, ${t.participantB})`,
      sql`greatest(${t.participantA}, ${t.participantB})`,
    ),
    check("exclusions_distinct", sql`${t.participantA} <> ${t.participantB}`),
  ],
);

export const assignments = pgTable(
  "assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    giverId: uuid("giver_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    ciphertext: text("ciphertext").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("assignments_giver_key").on(t.giverId),
    index("assignments_room_idx").on(t.roomId),
  ],
);

export type Room = typeof rooms.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type WishlistItem = typeof wishlistItems.$inferSelect;
export type Exclusion = typeof exclusions.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
