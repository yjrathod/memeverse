import { describe, expect, test } from "bun:test";
import { parseTransaction } from "./transaction-parser.ts";

describe("parseTransaction", () => {
  test("creates a detailed summary for known DEX transactions", () => {
    const tx = {
      meta: {
        err: null,
        fee: 5000,
        computeUnitsConsumed: 200000,
      },
      transaction: {
        signatures: ["sig-123"],
        message: {
          header: {
            numRequiredSignatures: 1,
          },
          accountKeys: [
            "FeePayer1111111111111111111111111111111111",
            "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",
          ],
          instructions: [{ programIdIndex: 1 }],
        },
      },
    };

    const parsed = parseTransaction(tx, { slot: 42n, blockTime: 1_700_000_000 });

    expect(parsed).not.toBeNull();
    expect(parsed).toMatchObject({
      transactionId: "sig-123",
      type: "swap",
      transactionType: "swap",
      status: "success",
      slot: 42n,
      blockTime: 1_700_000_000,
      involved: ["RAYDIUM"],
      programNames: ["RAYDIUM"],
      instructionCount: 1,
      signerCount: 1,
      fee: 5000,
      computeUnitsConsumed: 200000,
      feePayer: "FeePayer1111111111111111111111111111111111",
      description: "DEX interaction via RAYDIUM",
    });
    expect(parsed?.programIds).toEqual([
      "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",
    ]);
  });

  test("filters out transactions that are not marketplace-relevant", () => {
    const tx = {
      meta: {
        err: null,
        fee: 1000,
      },
      transaction: {
        signatures: ["sig-456"],
        message: {
          header: {
            numRequiredSignatures: 1,
          },
          accountKeys: [
            "FeePayer1111111111111111111111111111111111",
            "11111111111111111111111111111111",
          ],
          instructions: [{ programIdIndex: 1 }],
        },
      },
    };

    expect(parseTransaction(tx)).toBeNull();
  });
});
