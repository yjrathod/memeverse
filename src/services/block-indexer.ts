import { fetchBlock } from "./block-services.ts";
import { solanaRpc } from "../lib/solana.ts";
import { parseTransaction } from "./transaction-parser.ts";


let lastProcessedSlot = 0n;
let isPolling = false;
const MAX_SLOTS_PER_POLL = 5;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollBlocks() {
  if (isPolling) {
    return;
  }

  isPolling = true;
  try {
    let currentSlot: bigint;
    try {
      currentSlot = await solanaRpc.getSlot().send();
    } catch (error) {
      console.error("Unable to fetch the current Solana slot:", error);
      return;
    }

    if (currentSlot <= lastProcessedSlot) {
      return;
    }
    
    const endSlot = currentSlot - 1n; // this prevents in-progress slots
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

        for (const tx of block.transactions) {
          const transaction = parseTransaction(tx, {
            slot,
            blockTime: block.blockTime == null ? null : Number(block.blockTime),
          });
          if (transaction) {
            console.log(
              JSON.stringify(transaction, (_, value) =>
                typeof value === "bigint" ? value.toString() : value,
              2)
            );
          }
        }

        console.log(`Slot ${slot}: ${signatures.length} txs`);
      } catch (error) {
        console.warn(`Unable to index slot ${slot}:`, error);
      }

      await sleep(200);
    }

    lastProcessedSlot = batchEnd;
  } finally {
    isPolling = false;
  }
}

export async function startIndexer() {
  console.log("Memeverse indexer starting...");
  lastProcessedSlot = await solanaRpc.getSlot().send();
  console.log(`Waiting for confirmed blocks after slot ${lastProcessedSlot}.`);

  setInterval(() => void pollBlocks(), 5_000);
  await new Promise(() => { });
}
