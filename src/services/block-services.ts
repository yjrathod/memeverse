import { solanaRpc } from "../lib/solana.ts";

export async function fetchBlock(slot: bigint) {
  const block = await solanaRpc
    .getBlock(slot, {
      commitment: "confirmed",
      encoding: "json",
      transactionDetails: "full",
      maxSupportedTransactionVersion: 0,
      rewards: true,
    })
    .send();

  return block;
}
