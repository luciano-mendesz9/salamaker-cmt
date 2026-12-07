import { randomInt } from "node:crypto";

export function buildSecretSantaAssignments(participantIds: string[], forbiddenCodes: ReadonlySet<string> = new Set(), preservedCodes: ReadonlyMap<string, string> = new Map()) {
  if (participantIds.length < 3 || participantIds.length > 500 || new Set(participantIds).size !== participantIds.length) {
    throw new Error("INVALID_SECRET_SANTA_PARTICIPANTS");
  }

  const order = [...participantIds];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }

  const usedCodes = new Set(participantIds.map(id => preservedCodes.get(id)).filter((code): code is string => Boolean(code)));
  return order.map((giverId, index) => {
    let code = preservedCodes.get(giverId);
    if (!code) {
      do { code = String(randomInt(10_000)).padStart(4, "0"); } while (usedCodes.has(code) || forbiddenCodes.has(code));
    }
    usedCodes.add(code);
    return { giverId, recipientId: order[(index + 1) % order.length], code };
  });
}
