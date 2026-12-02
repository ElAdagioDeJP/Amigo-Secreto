export type DrawParticipant = { id: string; exclusions: string[] };
export type DrawResult = { giverId: string; receiverId: string }[];

export class DrawImpossibleError extends Error {
  constructor(message = "No valid assignment exists") {
    super(message);
    this.name = "DrawImpossibleError";
  }
}

const MAX_SHUFFLE_ATTEMPTS = 200;
const MAX_SEARCH_NODES = 1_000_000;

export function drawAssignments(
  participants: DrawParticipant[],
  random: () => number = Math.random,
): DrawResult {
  const size = participants.length;
  if (size === 0) return [];

  const ids = participants.map((participant) => participant.id);
  if (new Set(ids).size !== size) {
    throw new DrawImpossibleError("Participant ids must be unique");
  }

  const indexById = new Map(ids.map((id, index) => [id, index]));
  const blocked = ids.map(() => new Set<number>());

  participants.forEach((participant, index) => {
    blocked[index].add(index);
    for (const exclusion of participant.exclusions) {
      const other = indexById.get(exclusion);
      if (other === undefined) continue;
      blocked[index].add(other);
      blocked[other].add(index);
    }
  });

  const allowed = blocked.map((blockedReceivers) =>
    ids.map((_, index) => index).filter((index) => !blockedReceivers.has(index)),
  );

  if (allowed.some((receivers) => receivers.length === 0)) {
    throw new DrawImpossibleError();
  }

  const allowedSets = allowed.map((receivers) => new Set(receivers));
  const assignment =
    tryShuffleAssignment(allowedSets, random) ?? searchAssignment(allowed);

  return assignment.map((receiverIndex, giverIndex) => ({
    giverId: ids[giverIndex],
    receiverId: ids[receiverIndex],
  }));
}

function tryShuffleAssignment(
  allowed: Set<number>[],
  random: () => number,
): number[] | null {
  const size = allowed.length;

  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt++) {
    const receivers = shuffle(
      Array.from({ length: size }, (_, index) => index),
      random,
    );
    if (receivers.every((receiver, giver) => allowed[giver].has(receiver))) {
      return receivers;
    }
  }

  return null;
}

function searchAssignment(allowed: number[][]): number[] {
  const size = allowed.length;
  const order = Array.from({ length: size }, (_, index) => index).sort(
    (a, b) => allowed[a].length - allowed[b].length,
  );
  const used = new Array<boolean>(size).fill(false);
  const assignment = new Array<number>(size).fill(-1);
  let nodes = 0;

  const search = (depth: number): boolean => {
    if (depth === size) return true;
    const giver = order[depth];

    for (const receiver of allowed[giver]) {
      if (used[receiver]) continue;
      nodes += 1;
      if (nodes > MAX_SEARCH_NODES) {
        throw new DrawImpossibleError("Search budget exhausted");
      }
      used[receiver] = true;
      assignment[giver] = receiver;
      if (search(depth + 1)) return true;
      used[receiver] = false;
      assignment[giver] = -1;
    }

    return false;
  };

  if (!search(0)) {
    throw new DrawImpossibleError();
  }

  return assignment;
}

function shuffle(items: number[], random: () => number): number[] {
  for (let index = items.length - 1; index > 0; index--) {
    const swapIndex = Math.min(
      index,
      Math.floor(random() * (index + 1)),
    );
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  return items;
}
