import { fetchBlock } from "./block-services.ts";
import { solanaRpc } from "../lib/solana.ts";

let lastProcessedSlot = 0n;
const MAX_SLOTS_PER_POLL = 5;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollBlocks() {
  let currentSlot: bigint;
  try {
    currentSlot = await solanaRpc.getSlot().send();
  } catch {
    return; // Rate limited on getSlot too
  }

  if (currentSlot <= lastProcessedSlot) {
    return;
  }

  const endSlot = currentSlot - 1n; // -1 to avoid fetching in-progress slots
  const slotsToFetch = Number(endSlot - lastProcessedSlot);
  const batchEnd = lastProcessedSlot + BigInt(Math.min(slotsToFetch, MAX_SLOTS_PER_POLL));

  for (let slot = lastProcessedSlot + 1n; slot <= batchEnd; slot++) {
    try {
      const block = await fetchBlock(slot);

      if (!block) {
        continue;
      }

      const signatures = block.transactions.map(
        (tx) => tx.transaction.signatures[0]
      );

      console.log(`Slot ${slot}: ${signatures.length} txs`);
    } catch {
      // Slot was skipped by validator
    }

    await sleep(200); // Respect rate limits
  }

  lastProcessedSlot = batchEnd;
}

export async function startIndexer() {
  console.log("Memeverse indexer starting...");
  lastProcessedSlot = await solanaRpc.getSlot().send();

  setInterval(pollBlocks, 5_000);
  await new Promise(() => {}); // Keep alive
}
