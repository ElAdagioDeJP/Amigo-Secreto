import { describe, expect, it } from "vitest";
import {
  DrawImpossibleError,
  drawAssignments,
  type DrawParticipant,
  type DrawResult,
} from "./draw";

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticipants(size: number, run: number): DrawParticipant[] {
  return Array.from({ length: size }, (_, index) => {
    const id = `p${index}`;
    const exclusions =
      size >= 4 && (index + run) % 6 === 0
        ? [`p${(index + 1) % size}`]
        : [];

    return { id, exclusions };
  });
}

function assertValid(
  participants: DrawParticipant[],
  result: DrawResult,
): void {
  const ids = participants.map((participant) => participant.id);
  const givers = result.map((assignment) => assignment.giverId);
  const receivers = result.map((assignment) => assignment.receiverId);

  expect(result).toHaveLength(ids.length);
  expect(new Set(givers).size).toBe(ids.length);
  expect(new Set(receivers).size).toBe(ids.length);
  expect([...givers].sort()).toEqual([...ids].sort());
  expect([...receivers].sort()).toEqual([...ids].sort());

  const blocked = new Set<string>();
  for (const participant of participants) {
    for (const exclusion of participant.exclusions) {
      blocked.add(`${participant.id}->${exclusion}`);
      blocked.add(`${exclusion}->${participant.id}`);
    }
  }

  for (const { giverId, receiverId } of result) {
    expect(giverId).not.toBe(receiverId);
    expect(blocked.has(`${giverId}->${receiverId}`)).toBe(false);
  }
}

describe("drawAssignments", () => {
  for (let size = 3; size <= 50; size++) {
    it(`produces a valid assignment for ${size} participants`, () => {
      for (let run = 0; run < 20; run++) {
        const participants = buildParticipants(size, run);
        const result = drawAssignments(
          participants,
          seededRandom(size * 100 + run),
        );

        assertValid(participants, result);
      }
    });
  }

  it("is deterministic for a fixed random source", () => {
    const participants = buildParticipants(12, 3);

    const first = drawAssignments(participants, seededRandom(42));
    const second = drawAssignments(participants, seededRandom(42));

    expect(first).toEqual(second);
  });

  it("handles 200 participants", () => {
    const participants = buildParticipants(200, 0);

    const result = drawAssignments(participants);

    assertValid(participants, result);
  });

  it("falls back to backtracking when shuffling cannot satisfy the exclusions", () => {
    const participants = [
      { id: "p0", exclusions: ["p1"] },
      { id: "p1", exclusions: [] },
      { id: "p2", exclusions: [] },
      { id: "p3", exclusions: [] },
    ];

    const result = drawAssignments(participants, () => 0);

    assertValid(participants, result);
  });

  it("throws when two participants exclude each other", () => {
    const participants = [
      { id: "ana", exclusions: ["luis"] },
      { id: "luis", exclusions: ["ana"] },
    ];

    expect(() => drawAssignments(participants)).toThrow(DrawImpossibleError);
  });

  it("throws when a single participant cannot avoid themselves", () => {
    expect(() =>
      drawAssignments([{ id: "ana", exclusions: [] }]),
    ).toThrow(DrawImpossibleError);
  });

  it("throws when a participant cannot receive anyone", () => {
    const participants = [
      { id: "ana", exclusions: ["luis", "marta"] },
      { id: "luis", exclusions: [] },
      { id: "marta", exclusions: [] },
    ];

    expect(() => drawAssignments(participants)).toThrow(DrawImpossibleError);
  });

  it("throws when the allowed receivers cannot cover every giver", () => {
    const participants = [
      { id: "p0", exclusions: ["p1", "p3"] },
      { id: "p1", exclusions: ["p3"] },
      { id: "p2", exclusions: [] },
      { id: "p3", exclusions: [] },
    ];

    expect(() => drawAssignments(participants)).toThrow(DrawImpossibleError);
  });
});
